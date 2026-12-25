import { useSyncExternalStore } from "react";

interface Work {
  /** Requests that are running or waiting. */
  pending: number;
  /** The link being deleted, if one is. */
  deletingId?: string;
}

const idle: Work = { pending: 0 };

// Kept per tree and outside the list, which goes away when the tab changes
// while its requests, and the Undo in a toast, carry on.
const work = new Map<string, Work>();
const lastRequest = new Map<string, Promise<unknown>>();
const listeners = new Set<() => void>();

const readWork = (pageId: string) => work.get(pageId) ?? idle;

const setWork = (pageId: string, change: Partial<Work>) => {
  work.set(pageId, { ...readWork(pageId), ...change });
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useLinkWork = (pageId: string) =>
  useSyncExternalStore(subscribe, () => readWork(pageId));

/**
 * Runs requests that rewrite the whole order of a tree one after another.
 * Handle a failure inside `request`.
 */
export const inTurn = (
  pageId: string,
  request: () => Promise<void>,
  deletingId?: string
) => {
  const { pending } = readWork(pageId);
  setWork(pageId, { pending: pending + 1, ...(deletingId && { deletingId }) });

  const done = (lastRequest.get(pageId) ?? Promise.resolve())
    .then(request)
    .finally(() =>
      setWork(pageId, {
        pending: readWork(pageId).pending - 1,
        ...(deletingId && { deletingId: undefined }),
      })
    );
  lastRequest.set(pageId, done.catch(() => undefined));
  return done;
};

// A restored link gets a new id; other Undos may still know it by the old one.
const newIds = new Map<string, string>();

export const setNewId = (oldId: string, id: string) => newIds.set(oldId, id);

const currentId = (id: string): string =>
  newIds.has(id) ? currentId(newIds.get(id)) : id;

interface Deleted {
  id: string;
  following: string[];
}

const deleted = new Map<string, Deleted[]>();

export const rememberDeleted = (pageId: string, link: Deleted) =>
  deleted.set(pageId, [...(deleted.get(pageId) ?? []), link]);

/**
 * The links after this one, with every deleted link, and this one if it was
 * deleted, in its old place among those in `shown`.
 */
export const linksAfter = (pageId: string, id: string, shown: string[]) => {
  const ids = [...shown];
  for (const link of [...(deleted.get(pageId) ?? [])].reverse()) {
    const goneId = currentId(link.id);
    if (ids.includes(goneId)) continue;
    const next = link.following.map(currentId).find((one) => ids.includes(one));
    ids.splice(next ? ids.indexOf(next) : ids.length, 0, goneId);
  }
  return ids.slice(ids.indexOf(id) + 1);
};
