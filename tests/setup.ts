/**
 * jsdom 缺的浏览器 API。
 *
 * 这些不是「为了让测试过」的假实现，而是 jsdom 真的没有、浏览器真的有的东西：
 * Reka UI 的浮层靠 ResizeObserver 与指针捕获定位，缺了会在 mount 时抛错，
 * 而那是环境问题不是组件问题 —— 补齐后才可能发现真正的缺陷。
 */

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

if (!globalThis.ResizeObserver) {
  globalThis.ResizeObserver = ResizeObserverStub as unknown as typeof ResizeObserver;
}

if (!globalThis.IntersectionObserver) {
  class IntersectionObserverStub {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
    root = null;
    rootMargin = "";
    thresholds = [];
  }
  globalThis.IntersectionObserver = IntersectionObserverStub as unknown as typeof IntersectionObserver;
}

if (!window.matchMedia) {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

// 指针捕获：Select / Combobox / Slider 在按下时调用
for (const fn of ["hasPointerCapture", "setPointerCapture", "releasePointerCapture"] as const) {
  if (!(Element.prototype as unknown as Record<string, unknown>)[fn]) {
    (Element.prototype as unknown as Record<string, unknown>)[fn] = () => false;
  }
}

if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {};
}

// jsdom 的所有元素尺寸都是 0，Reka 的 popper 会因此算出 NaN 并警告
if (!Range.prototype.getBoundingClientRect) {
  Range.prototype.getBoundingClientRect = () => ({
    x: 0, y: 0, width: 0, height: 0, top: 0, right: 0, bottom: 0, left: 0,
    toJSON: () => ({}),
  });
}

// jsdom 没有 Web Animations API，Toast 的倒计时进度条用它
if (!Element.prototype.animate) {
  Element.prototype.animate = function animate() {
    const anim = {
      cancel() {},
      finish() {},
      play() {},
      pause() {},
      reverse() {},
      currentTime: 0,
      onfinish: null as null | (() => void),
      finished: Promise.resolve(),
    };
    return anim as unknown as Animation;
  };
}

// 关掉 Vue 的开发态提示，避免输出被「缺少 required prop」这类噪音淹没
// 只影响测试输出，不影响断言。
