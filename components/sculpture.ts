export type SculptureFrame = {
  width: number;
  height: number;
  progress: number;
  rotation: number;
  tilt: number;
};

export function buildSculpture(host: HTMLElement) {
  const canvas = document.createElement("canvas");
  const state: SculptureFrame = {
    width: 0, height: 0, progress: 0, rotation: 0, tilt: 0,
  };
  const surface = canvas.transferControlToOffscreen();
  const worker = new Worker(new URL("./sculpture.worker.ts", import.meta.url), { type: "module" });
  let busy = true;
  let dirty = false;
  let disposed = false;
  let frame = 0;
  let targetX = 0, targetY = 0;

  // A slow device only ever needs the latest position. Never queue a backlog
  // of stale wheel and pointer events while the first shader is compiling.
  function send() {
    frame = 0;
    if (busy || disposed || !dirty) return;
    state.rotation += (targetX - state.rotation) * .15;
    state.tilt += (targetY - state.tilt) * .15;
    dirty = Math.abs(targetX - state.rotation) + Math.abs(targetY - state.tilt) > .001;
    busy = true;
    worker.postMessage(state);
  }
  function request() {
    dirty = true;
    if (!busy && !frame && !disposed) frame = requestAnimationFrame(send);
  }
  function measure() {
    const dpr = Math.min(1.6, window.devicePixelRatio);
    state.width = Math.max(1, Math.round(host.clientWidth * dpr));
    state.height = Math.max(1, Math.round(host.clientHeight * dpr));
    request();
  }
  function move(e: PointerEvent) {
    if (e.pointerType !== "mouse") return;
    targetX = e.offsetX / host.clientWidth - .5;
    targetY = e.offsetY / host.clientHeight - .5;
    request();
  }
  function leave() {
    targetX = targetY = 0;
    request();
  }
  const resize = new ResizeObserver(measure);
  function dispose() {
    disposed = true;
    cancelAnimationFrame(frame);
    resize.disconnect();
    host.removeEventListener("pointermove", move);
    host.removeEventListener("pointerleave", leave);
    worker.terminate();
    canvas.remove();
  }
  worker.onmessage = ({ data }) => {
    if (data !== "rendered") return dispose();
    busy = false;
    if (!canvas.isConnected && !disposed) host.appendChild(canvas);
    if (dirty) request();
  };
  worker.onerror = dispose;
  measure();
  worker.postMessage({ ...state, canvas: surface }, [surface]);
  resize.observe(host);
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerleave", leave);
  return {
    draw(progress: number) {
      state.progress = progress;
      request();
    },
    dispose,
  };
}
