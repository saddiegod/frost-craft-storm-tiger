/**
 * Extension points for a later native / advanced phase.
 * These interfaces are intentionally unimplemented in v1 so the rest of the
 * app can adopt them without a rewrite.
 */

import type { Track } from "./types";

/** Receive a file shared from Telegram, Files, or another iOS app. */
export type SharedFileIntake = {
  ingest(file: File, meta?: { sourceApp?: string }): Promise<Track>;
};

/** Look up missing artwork from an online provider. */
export type CoverLookup = {
  find(track: Pick<Track, "title" | "artist" | "album">): Promise<Blob | null>;
};

/** Fetch synced lyrics. */
export type LyricsProvider = {
  find(track: Pick<Track, "title" | "artist" | "album" | "duration">): Promise<string | null>;
};

/** Cross-device library sync. */
export type LibrarySync = {
  exportBundle(): Promise<Blob>;
  importBundle(bundle: Blob): Promise<void>;
};

/** Duplicate detection by fingerprint / metadata. */
export type DuplicateDetector = {
  findDuplicates(tracks: Track[]): Array<[string, string]>;
};

export const SHARE_INTAKE_NOTES = {
  web: "El Web Share Target API no está disponible en Safari iOS. En la web, la importación se hace con el selector de archivos.",
  native:
    "Para recibir canciones desde Telegram u otras apps hace falta un target nativo: una Share Extension de iOS (Swift) o un development build de Expo con expo-share-intent. El archivo llegaría a SharedFileIntake.ingest y reutilizaría el mismo pipeline de metadatos / IndexedDB.",
};

export const BACKGROUND_AUDIO_NOTES = {
  web: "Safari iOS mantiene audio de un PWA si se inició con un gesto del usuario y se usa un elemento <audio>. Media Session alimenta la pantalla de bloqueo en iOS 15+.",
  native:
    "CarPlay, widgets, Siri y control total de segundo plano requieren un binario nativo (UIBackgroundModes audio, Now Playing Info Center, CarPlay template, App Intents).",
};
