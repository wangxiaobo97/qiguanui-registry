/**
 * 页面卡片拖拽排序（通用零侵入引擎）。
 *
 * 自动识别页面 `<main>` 内的卡片网格（StatCard / Panel / 卡片容器），
 * 鼠标移入卡片时在顶部居中浮现精致的 6 点拖拽手柄，支持直接拖放调序，
 * 按页面维度持久化至 localStorage，并提供一键重置。
 */

const STORAGE_PREFIX = "qiguanui.card-order.";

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

  const children = Array.from(grid.children).filter((n): n is HTMLElement => n instanceof HTMLElement);
  if (children.length < 2 || children.length > 12) return false;

  const cardCount = children.filter(isCardElement).length;
  return cardCount >= 2 && cardCount === children.length;
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(target.closest("input, textarea, select, [contenteditable='true']"));
}

interface GridState {
  grid: HTMLElement;
  originalOrder: HTMLElement[];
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
  const storageKey = `${STORAGE_PREFIX}${pageKey}`;
  const grids: GridState[] = [];
  const cleanups: (() => void)[] = [];

  let draggingCard: HTMLElement | null = null;
  let draggingGrid: HTMLElement | null = null;

  function loadSaved(): number[][] | null {
    try {
      const raw = window.localStorage.getItem(storageKey);
      return raw ? (JSON.parse(raw) as number[][]) : null;
    } catch {
      return null;
    }
  }

  function saveOrder() {
    const snapshot = grids.map(({ grid, originalOrder }) =>
      Array.from(grid.children).map((el) => originalOrder.indexOf(el as HTMLElement)),
    );
    const isDefault = snapshot.every((order) => order.every((idx, pos) => idx === pos));
    try {
      if (isDefault) window.localStorage.removeItem(storageKey);
      else window.localStorage.setItem(storageKey, JSON.stringify(snapshot));
    } catch {
      /* ignore quota */
    }
    onDirtyChange?.(!isDefault);
  }

  const candidateGrids = Array.from(root.querySelectorAll<HTMLElement>(".grid")).filter(isDraggableGrid);
  const savedOrders = loadSaved();

  candidateGrids.forEach((grid, gridIdx) => {
    const originalOrder = Array.from(grid.children).filter((n): n is HTMLElement => n instanceof HTMLElement);
    grids.push({ grid, originalOrder });

    // 恢复已保存顺序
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

      // 注入顶部居中悬浮拖拽手柄（鼠标移入卡片时浮现）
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
          e.dataTransfer.setData("text/plain", card.dataset.qgCard ?? "card");
        }
      };

      const onDragOver = (e: DragEvent) => {
        if (!draggingCard || draggingGrid !== grid || draggingCard === card) return;
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
        card.classList.add("qg-card-dragover");
      };

      const onDragLeave = () => {
        card.classList.remove("qg-card-dragover");
      };

      const onDrop = (e: DragEvent) => {
        if (!draggingCard || draggingGrid !== grid || draggingCard === card) return;
        e.preventDefault();
        card.classList.remove("qg-card-dragover");

        const siblings = Array.from(grid.children);
        const fromIdx = siblings.indexOf(draggingCard);
        const toIdx = siblings.indexOf(card);
        if (fromIdx < 0 || toIdx < 0) return;

        if (fromIdx < toIdx) grid.insertBefore(draggingCard, card.nextSibling);
        else grid.insertBefore(draggingCard, card);
        saveOrder();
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

  if (savedOrders && savedOrders.length > 0) {
    const isDirty = savedOrders.some((order) => order.some((idx, pos) => idx !== pos));
    onDirtyChange?.(isDirty);
  }

  return {
    reset() {
      for (const { grid, originalOrder } of grids) {
        for (const el of originalOrder) grid.appendChild(el);
      }
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        /* ignore */
      }
      onDirtyChange?.(false);
    },
    destroy() {
      for (const fn of cleanups) fn();
    },
  };
}
