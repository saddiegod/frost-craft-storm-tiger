import type { StoreApi } from "zustand";
import type { LibraryState } from "./library-store";
import { persistSoon } from "./playback";
import { moveQueueItem } from "./queue";

type QueueActions = Pick<LibraryState, "addToQueue" | "playNext" | "removeFromQueue" | "reorderQueue" | "playFromQueue">;

export function createQueueActions(set: StoreApi<LibraryState>["setState"], get: () => LibraryState): QueueActions {
  return {
    addToQueue: (id) => {
      if (!get().tracks.some((t) => t.id === id)) return;
      const queue = [...get().queue];
      if (queue.length === 0 && get().currentId) queue.push(get().currentId!);
      queue.push(id);
      navigator.vibrate?.(12);
      set({ queue, toast: "Añadida a la cola" });
      persistSoon(get);
    },

    playNext: (id) => {
      if (!get().tracks.some((track) => track.id === id)) return;
      navigator.vibrate?.(12);
      const { queue, index, currentId } = get();
      const nextQueue = [...queue];
      if (nextQueue.length === 0 && currentId) nextQueue.push(currentId);
      nextQueue.splice(index + 1, 0, id);
      set({ queue: nextQueue, toast: "Se reproducirá a continuación" });
      persistSoon(get);
    },

    removeFromQueue: (queueIndex) => {
      const queue = [...get().queue];
      if (!Number.isInteger(queueIndex) || queueIndex < 0 || queueIndex >= queue.length || queueIndex === get().index) return;
      queue.splice(queueIndex, 1);
      const index = get().index > queueIndex ? get().index - 1 : get().index;
      set({ queue, index });
      persistSoon(get);
    },

    reorderQueue: (from, to) => {
      const { queue, index } = get();
      const next = moveQueueItem(queue, index, from, to);
      if (!next) return;
      set(next);
      persistSoon(get);
    },

    playFromQueue: async (queueIndex) => {
      const id = get().queue[queueIndex];
      if (id) await get().playTrack(id, get().queue, { index: queueIndex });
    },

  };
}
