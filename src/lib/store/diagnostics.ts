const events: Array<{ at: string; event: string }> = [];
export function recordPlayback(event: string) {
  events.push({ at: new Date().toISOString(), event });
  if (events.length > 30) events.shift();
}
export function playbackDiagnostics(state: string) {
  return JSON.stringify({ version: "2.0.0", state, installed: matchMedia("(display-mode: standalone)").matches,
    audioSession: "audioSession" in navigator, events }, null, 2);
}
