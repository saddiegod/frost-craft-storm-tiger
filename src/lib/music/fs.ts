import { Filesystem, Directory } from '@capacitor/filesystem';

// In browser, fallback to localforage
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

export async function loadAudioFile(id: string): Promise<Blob | null> {
  if (isNative) {
    try {
      const result = await Filesystem.readFile({
        path: `music/${id}`,
        directory: Directory.Data,
      });
      return base64ToBlob(`data:audio/mpeg;base64,${result.data}`);
    } catch {
      return null;
    }
  } else {
    if (!localforage) await import('localforage').then(lf => localforage = lf.default);
    return localforage.getItem(id);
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
