import { create } from "zustand";
import type { LocalVideo } from "@/lib/music/db";

export const useVideoSession = create<{
  selected: LocalVideo | null;
  imported: LocalVideo | null;
  recent: LocalVideo | null;
  playing: boolean;
  audioOnly: boolean;
  toggle: (() => void) | null;
  open: ((file: LocalVideo, play?: boolean) => Promise<void>) | null;
  importFile: (() => void) | null;
}>()(() => ({ selected: null, imported: null, recent: null, playing: false, audioOnly: false, toggle: null, open: null, importFile: null }));
