/**
 * 页面卡片交互布局增强（通用零侵入引擎）：
 * 1. 卡片网格内鼠标移入相邻卡片间隙 → 浮现竖向拖拽分割条，可左右拖动调整卡片宽度比例；
 * 2. 卡片顶部居中悬浮 6 点拖拽手柄 → 可拖放调整卡片顺序；
 * 3. 按页面维度持久化至 localStorage，支持顶栏一键「重置布局」。
 */

const ORDER_PREFIX = "qiguanui.card-order.";
const SPLIT_PREFIX = "qiguanui.card-split.";

const GRIP_SVG = `<svg viewBox="0 0 16 8" width="16" height="8" fill="currentColor" aria-hidden="true">
  <circle cx="3" cy="2" r="1.2"/><circle cx="8" cy="2" r="1.2"/><circle cx="13" cy="2" r="1.2"/>
  <circle cx="3" cy="6" r="1.2"/><circle cx="8" cy="6" r="1.2"/><circle cx="13" cy="6" r="1.2"/>
</svg>`;

function isCardElement(el: HTMLElement): boolean {
  if (el.hasAttribute("data-no-drag")) return false;
  if (el.getAttribute("draggable") === "true" && !el.hasAttribute("data-qg-card")) return false;
  const cls = el.className;
  if (typeof cls !== "string") return false;
  const hasCardRadius = /\brounded-(xl|2xl|3xl)\b/.test(cls);
  const hasCardSurface =
    /\b(border|bg-background-primary-default|shadow-xs|shadow-card)\b/.test(cls) ||
    el.dataset.slot === "panel" ||
    el.dataset.slot === "stat-card";
  return hasCardRadius && hasCardSurface;
}

function isDraggableGrid(grid: HTMLElement): boolean {
  if (grid.tagName === "DL" || grid.tagName === "FORM") return false;
  if (grid.closest("[data-no-drag], [role='dialog'], form")) return false;
  if (grid.querySelector("[draggable='true']:not([data-qg-card])")) return false;

  const children = Array.from(grid.children).filter(
    (n): n is HTMLElement => n instanceof HTMLElement && !n.classList.contains("qg-split-gutter"),
  );
  if (children.length < 2 || children.length > 12) return false;

  const cardCount = children.filter(isCardElement).length;
  return cardCount >= 2 && cardCount === children.length;
}

function isResizableSplitGrid(grid: HTMLElement): boolean {
  if (grid.tagName === "DL" || grid.tagName === "FORM") return false;
  if (grid.closest("[data-no-drag], [role='dialog']")) return false;
  const children = Array.from(grid.children).filter(
    (n): n is HTMLElement => n instanceof HTMLElement && !n.classList.contains("qg-split-gutter"),
  );
  if (children.length !== 2) return false;
  return children.some(isCardElement);
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(target.closest("input, textarea, select, [contenteditable='true']"));
}

interface GridState {
  grid: HTMLElement;
  originalOrder: HTMLElement[];
}

interface SplitState {
  grid: HTMLElement;
  leftEl: HTMLElement;
  rightEl: HTMLElement;
  gutter: HTMLElement;
  ratio: number | null;
}

export interface CardDragController {
  reset: () => void;
  destroy: () => void;
}

export function initDraggableCards(
  root: HTMLElement,
  pageKey: string,
  onDirtyChange?: (dirty: boolean) => void,
): CardDragController {
  const orderKey = `${ORDER_PREFIX}${pageKey}`;
  const splitKey = `${SPLIT_PREFIX}${pageKey}`;
  const grids: GridState[] = [];
  const splits: SplitState[] = [];
  const cleanups: (() => void)[] = [];

  let draggingCard: HTMLElement | null = null;
  let draggingGrid: HTMLElement | null = null;

  function loadJson<T>(key: string): T | null {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }

  function computeDirty(): boolean {
    const orderDirty = grids.some(({ grid, originalOrder }) => {
      const current = Array.from(grid.children).filter((el) => !el.classList.contains("qg-split-gutter"));
      return current.some((el, pos) => originalOrder.indexOf(el as HTMLElement) !== pos);
    });
    const splitDirty = splits.some((s) => s.ratio !== null);
    return orderDirty || splitDirty;
  }

  function saveOrder() {
    const snapshot = grids.map(({ grid, originalOrder }) =>
      Array.from(grid.children)
        .filter((el) => !el.classList.contains("qg-split-gutter"))
        .map((el) => originalOrder.indexOf(el as HTMLElement)),
    );
    const isDefault = snapshot.every((order) => order.every((idx, pos) => idx === pos));
    try {
      if (isDefault) window.localStorage.removeItem(orderKey);
      else window.localStorage.setItem(orderKey, JSON.stringify(snapshot));
    } catch {
      /* ignore quota */
    }
    onDirtyChange?.(computeDirty());
  }

  function saveSplits() {
    const snapshot = splits.map((s) => s.ratio);
    const isDefault = snapshot.every((r) => r === null);
    try {
      if (isDefault) window.localStorage.removeItem(splitKey);
      else window.localStorage.setItem(splitKey, JSON.stringify(snapshot));
    } catch {
      /* ignore quota */
    }
    onDirtyChange?.(computeDirty());
  }

  /* ───────────────────── 1. 卡片拖放换序 ───────────────────── */
  const allGrids = Array.from(root.querySelectorAll<HTMLElement>(".grid"));
  const candidateGrids = allGrids.filter(isDraggableGrid);
  const savedOrders = loadJson<number[][]>(orderKey);

  candidateGrids.forEach((grid, gridIdx) => {
    const originalOrder = Array.from(grid.children).filter(
      (n): n is HTMLElement => n instanceof HTMLElement && !n.classList.contains("qg-split-gutter"),
    );
    grids.push({ grid, originalOrder });

    const saved = savedOrders?.[gridIdx];
    if (saved && saved.length === originalOrder.length) {
      const valid = saved.every((i) => Number.isInteger(i) && i >= 0 && i < originalOrder.length);
      if (valid) {
        for (const idx of saved) grid.appendChild(originalOrder[idx]);
      }
    }

    originalOrder.forEach((card) => {
      card.setAttribute("data-qg-card", "true");
      card.setAttribute("draggable", "true");

      if (!card.querySelector(":scope > .qg-drag-handle")) {
        const handle = document.createElement("span");
        handle.className = "qg-drag-handle";
        handle.setAttribute("title", "拖动调整卡片顺序");
        handle.setAttribute("aria-hidden", "true");
        handle.innerHTML = GRIP_SVG;
        card.appendChild(handle);
      }

      const onDragStart = (e: DragEvent) => {
        if (isInteractiveTarget(e.target)) {
          e.preventDefault();
          return;
        }
        draggingCard = card;
        draggingGrid = grid;
        card.classList.add("qg-card-dragging");
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", "card");
        }
      };

      const onDragOver = (e: DragEvent) => {
        if (!draggingCard || draggingGrid !== grid || draggingCard === card) return;
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
        card.classList.add("qg-card-dragover");
      };

      const onDragLeave = () => card.classList.remove("qg-card-dragover");

      const onDrop = (e: DragEvent) => {
        if (!draggingCard || draggingGrid !== grid || draggingCard === card) return;
        e.preventDefault();
        card.classList.remove("qg-card-dragover");

        const siblings = Array.from(grid.children).filter((el) => !el.classList.contains("qg-split-gutter"));
        const fromIdx = siblings.indexOf(draggingCard);
        const toIdx = siblings.indexOf(card);
        if (fromIdx < 0 || toIdx < 0) return;

        if (fromIdx < toIdx) grid.insertBefore(draggingCard, card.nextSibling);
        else grid.insertBefore(draggingCard, card);
        saveOrder();
        syncAllGutters();
      };

      const onDragEnd = () => {
        card.classList.remove("qg-card-dragging");
        grid.querySelectorAll(".qg-card-dragover").forEach((el) => el.classList.remove("qg-card-dragover"));
        draggingCard = null;
        draggingGrid = null;
      };

      card.addEventListener("dragstart", onDragStart);
      card.addEventListener("dragover", onDragOver);
      card.addEventListener("dragleave", onDragLeave);
      card.addEventListener("drop", onDrop);
      card.addEventListener("dragend", onDragEnd);

      cleanups.push(() => {
        card.removeEventListener("dragstart", onDragStart);
        card.removeEventListener("dragover", onDragOver);
        card.removeEventListener("dragleave", onDragLeave);
        card.removeEventListener("drop", onDrop);
        card.removeEventListener("dragend", onDragEnd);
        card.removeAttribute("draggable");
        card.removeAttribute("data-qg-card");
        card.classList.remove("qg-card-dragging", "qg-card-dragover");
        card.querySelector(":scope > .qg-drag-handle")?.remove();
      });
    });
  });

  /* ───────────────────── 2. 相邻卡片间隙左右拖拽调宽 ───────────────────── */
  const splitGrids = allGrids.filter(isResizableSplitGrid);
  const savedSplits = loadJson<(number | null)[]>(splitKey);

  function applyRatio(state: SplitState, ratio: number | null) {
    state.ratio = ratio;
    if (ratio === null) {
      state.grid.style.gridTemplateColumns = "";
      state.leftEl.style.gridColumn = "";
      state.rightEl.style.gridColumn = "";
    } else {
      state.grid.style.gridTemplateColumns = `minmax(200px, ${ratio.toFixed(2)}%) minmax(200px, 1fr)`;
      state.leftEl.style.gridColumn = "auto";
      state.rightEl.style.gridColumn = "auto";
    }
    positionGutter(state);
  }

  function positionGutter(state: SplitState) {
    const items = Array.from(state.grid.children).filter(
      (n): n is HTMLElement => n instanceof HTMLElement && !n.classList.contains("qg-split-gutter"),
    );
    if (items.length !== 2) {
      state.gutter.style.display = "none";
      return;
    }
    const [a, b] = items;
    const gridRect = state.grid.getBoundingClientRect();
    const r1 = a.getBoundingClientRect();
    const r2 = b.getBoundingClientRect();

    // 窄屏竖排时自动隐藏，仅左右并排时显示
    if (r2.left <= r1.right - 2 || Math.abs(r1.top - r2.top) > 40) {
      state.gutter.style.display = "none";
      return;
    }

    const gapWidth = Math.max(12, r2.left - r1.right);
    const centerLeft = r1.right - gridRect.left + (r2.left - r1.right) / 2;
    state.gutter.style.display = "flex";
    state.gutter.style.left = `${Math.round(centerLeft - gapWidth / 2)}px`;
    state.gutter.style.width = `${Math.round(gapWidth)}px`;
  }

  function syncAllGutters() {
    requestAnimationFrame(() => {
      for (const s of splits) positionGutter(s);
    });
  }

  const ro = new ResizeObserver(() => syncAllGutters());

  splitGrids.forEach((grid, idx) => {
    const items = Array.from(grid.children).filter(
      (n): n is HTMLElement => n instanceof HTMLElement && !n.classList.contains("qg-split-gutter"),
    );
    if (items.length !== 2) return;

    grid.classList.add("qg-split-grid");
    const gutter = document.createElement("div");
    gutter.className = "qg-split-gutter";
    gutter.setAttribute("role", "separator");
    gutter.setAttribute("aria-orientation", "vertical");
    gutter.setAttribute("title", "左右拖动调整卡片宽度，双击还原");
    gutter.innerHTML = `<span class="qg-split-pill"></span>`;
    grid.appendChild(gutter);

    const state: SplitState = { grid, leftEl: items[0], rightEl: items[1], gutter, ratio: null };
    splits.push(state);

    const initialRatio = savedSplits?.[idx];
    if (typeof initialRatio === "number" && initialRatio >= 22 && initialRatio <= 78) {
      applyRatio(state, initialRatio);
    }

    const onMouseDown = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      gutter.classList.add("is-dragging");
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";

      const gridRect = grid.getBoundingClientRect();
      const onMove = (ev: MouseEvent) => {
        const rawPct = ((ev.clientX - gridRect.left) / gridRect.width) * 100;
        const clamped = Math.min(78, Math.max(22, rawPct));
        applyRatio(state, clamped);
      };

      const onUp = () => {
        gutter.classList.remove("is-dragging");
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
        saveSplits();
      };

      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    };

    const onDblClick = () => {
      applyRatio(state, null);
      saveSplits();
    };

    gutter.addEventListener("mousedown", onMouseDown);
    gutter.addEventListener("dblclick", onDblClick);
    ro.observe(grid);

    cleanups.push(() => {
      gutter.removeEventListener("mousedown", onMouseDown);
      gutter.removeEventListener("dblclick", onDblClick);
      gutter.remove();
      grid.classList.remove("qg-split-grid");
      applyRatio(state, null);
    });
  });

  syncAllGutters();
  onDirtyChange?.(computeDirty());

  return {
    reset() {
      for (const { grid, originalOrder } of grids) {
        for (const el of originalOrder) grid.appendChild(el);
      }
      for (const s of splits) {
        applyRatio(s, null);
      }
      try {
        window.localStorage.removeItem(orderKey);
        window.localStorage.removeItem(splitKey);
      } catch {
        /* ignore */
      }
      syncAllGutters();
      onDirtyChange?.(false);
    },
    destroy() {
      ro.disconnect();
      for (const fn of cleanups) fn();
    },
  };
}
