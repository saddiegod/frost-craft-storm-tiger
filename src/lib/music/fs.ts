import { Filesystem, Directory } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';

let localforage: any = null;
const isNative = typeof window !== 'undefined' && (window as any)?.Capacitor?.isNative;

if (!isNative && typeof window !== 'undefined') {
  import('localforage').then((lf) => {
    localforage = lf.default;
    localforage.config({
      name: 'SHINE',
      storeName: 'music_files',
    });
  });
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      resolve(reader.result as string);
    };
    reader.readAsDataURL(blob);
  });
}

function base64ToBlob(base64: string): Promise<Blob> {
  return fetch(base64).then(res => res.blob());
}

export async function storeAudioFile(id: string, file: Blob): Promise<void> {
  if (isNative) {
    const base64Data = await blobToBase64(file);
    await Filesystem.writeFile({
      path: `music/${id}`,
      data: base64Data,
      directory: Directory.Data,
    });
  } else {
    if (!localforage) await import('localforage').then(lf => localforage = lf.default);
    await localforage.setItem(id, file);
  }
}

export async function getAudioSrc(id: string): Promise<string | null> {
  if (isNative) {
    try {
      const uriResult = await Filesystem.getUri({
        path: `music/${id}`,
        directory: Directory.Data,
      });
      return Capacitor.convertFileSrc(uriResult.uri);
    } catch (e) {
      console.error("[FS] getAudioSrc native error:", e);
      return null;
    }
  } else {
    try {
      if (!localforage) await import('localforage').then(lf => localforage = lf.default);
      const blob = await localforage.getItem(id);
      if (blob) {
        return URL.createObjectURL(blob);
      }
      return null;
    } catch (e) {
      console.error("[FS] getAudioSrc web error:", e);
      return null;
    }
  }
}

export async function deleteAudioFile(id: string): Promise<void> {
  if (isNative) {
    try {
      await Filesystem.deleteFile({
        path: `music/${id}`,
        directory: Directory.Data,
      });
    } catch {
      // ignore
    }
  } else {
    if (!localforage) await import('localforage').then(lf => localforage = lf.default);
    await localforage.removeItem(id);
  }
}

export async function clearAudioFiles(): Promise<void> {
  if (isNative) {
    try {
      await Filesystem.rmdir({
        path: 'music',
        directory: Directory.Data,
        recursive: true
      });
    } catch {
      // Ignore
    }
  } else {
    if (!localforage) await import('localforage').then(lf => localforage = lf.default);
    await localforage.clear();
  }
}
