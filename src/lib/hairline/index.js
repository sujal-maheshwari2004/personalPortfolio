// Hairline runtime. The kernel and the figures run from their raw source, unchanged,
// so the files the hairline-create skill validates are exactly the files the site ships.
import kernelSrc from "./kernel.js?raw";

export const HL = new Function(`${kernelSrc}\nreturn HL;`)();

const sources = import.meta.glob("../../figures/*.js", { query: "?raw", import: "default" });
const cache = new Map();

/** Resolves to a figure's { name, means, rules, range, mount }; each file is fetched and run once. */
export function loadFigure(name) {
  if (!cache.has(name)) {
    const load = sources[`../../figures/${name}.js`];
    if (!load) return Promise.reject(new Error(`hairline: no figure "${name}"`));
    cache.set(
      name,
      load().then((src) => {
        let figure;
        new Function("HL", "hairline", src)(HL, (f) => (figure = f));
        return figure;
      })
    );
  }
  return cache.get(name);
}
