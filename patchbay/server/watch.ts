// Looks at the repository every couple of seconds and tells the open pages when something in it
// changed, so frames appear while ZCode is still rendering them.
import { scan, type Catalog } from "./catalog.ts";

export type Watcher = {
  /** The last scan. */
  readonly current: Catalog;
  /** Read the repository now; publishes through `onChange` when something changed. */
  refresh: () => Catalog;
  stop: () => void;
};

export function watchCatalog(root: string, onChange: (catalog: Catalog) => void, intervalMs = 2000): Watcher {
  let current = scan(root);
  let signature = current.signature;
  const refresh = () => {
    try {
      const next = scan(root);
      if (next.signature === signature) return current;
      signature = next.signature;
      current = next;
      onChange(next);
    } catch (error) {
      console.error(`Patchbay could not read the repository: ${(error as Error).message}`);
    }
    return current;
  };
  const timer = setInterval(refresh, intervalMs);
  // The timer must not keep the process alive on its own.
  timer.unref();
  return { get current() { return current; }, refresh, stop: () => clearInterval(timer) };
}
