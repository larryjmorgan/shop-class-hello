// iPad / iPhone specifics. Everything here is feature-detected, so desktop Chrome/Edge behave exactly as before.

/** iPhone, iPad, or an iPad in "desktop site" mode (which reports itself as a Mac with a touch screen). */
export function isAppleTouch(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

/** Safari on a Mac, or any browser on an iPad/iPhone (they are all Safari underneath). */
export function isAppleWebKit(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  return isAppleTouch() || (/AppleWebKit/.test(ua) && /Safari/.test(ua) && !/Chrome|Chromium|Edg|OPR/.test(ua));
}

/** Can this device hand a file to the system share sheet (Save Video → Photos, Save to Files, AirDrop…)? */
export function canShareFile(blob: Blob, name: string): boolean {
  try {
    return typeof navigator.share === 'function' && !!navigator.canShare?.({ files: [new File([blob], name, { type: blob.type })] });
  } catch {
    return false;
  }
}

/** Opens the share sheet with one file. Resolves 'shared', 'cancelled', or 'failed' (e.g. no tap to go with it). */
export async function shareFile(blob: Blob, name: string): Promise<'shared' | 'cancelled' | 'failed'> {
  try {
    await navigator.share({ files: [new File([blob], name, { type: blob.type || 'application/octet-stream' })] });
    return 'shared';
  } catch (e) {
    return (e as Error).name === 'AbortError' ? 'cancelled' : 'failed';
  }
}

/**
 * On an iPad the sound should play even when the iPad is set to silent (it's a movie app, not a notification).
 * Safari 16.4+ only; elsewhere this does nothing.
 */
export function preferPlaybackAudio() {
  const s = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
  if (s) {
    try { s.type = 'playback'; } catch { /* older Safari */ }
  }
}
