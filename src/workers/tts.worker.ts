import { TtsSession, PATH_MAP, HF_BASE } from '@realtimex/piper-tts-web';

const DB_NAME = 'piper-tts-cache';
const DB_VERSION = 1;
const STORE_NAME = 'models';

// IndexedDB Caching Utility for Piper Voice Model Files (.onnx & .json)
function openModelDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function getCachedFile(key: string): Promise<ArrayBuffer | null> {
  try {
    const db = await openModelDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function setCachedFile(key: string, data: ArrayBuffer): Promise<void> {
  try {
    const db = await openModelDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(data, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Non-fatal if storage quota restricts
  }
}

// Convert 16-bit or 32-bit PCM WAV ArrayBuffer to raw Float32Array PCM samples
function wavBufferToFloat32Array(wavBuffer: ArrayBuffer): { pcmData: Float32Array; sampleRate: number } {
  const view = new DataView(wavBuffer);
  const sampleRate = view.getUint32(24, true);
  const numChannels = view.getUint16(22, true);
  const bitsPerSample = view.getUint16(34, true);

  // Find "data" chunk offset in WAV header
  let offset = 36;
  while (offset < view.byteLength - 8) {
    const chunkId = String.fromCharCode(
      view.getUint8(offset),
      view.getUint8(offset + 1),
      view.getUint8(offset + 2),
      view.getUint8(offset + 3)
    );
    const chunkSize = view.getUint32(offset + 4, true);
    if (chunkId === 'data') {
      offset += 8;
      break;
    }
    offset += 8 + chunkSize;
  }

  const bytesPerSample = bitsPerSample / 8;
  const numSamples = Math.floor((view.byteLength - offset) / bytesPerSample / numChannels);
  const pcmData = new Float32Array(numSamples);

  if (bitsPerSample === 16) {
    for (let i = 0; i < numSamples; i++) {
      const sample = view.getInt16(offset + i * 2 * numChannels, true);
      pcmData[i] = sample / 32768.0;
    }
  } else if (bitsPerSample === 32) {
    for (let i = 0; i < numSamples; i++) {
      pcmData[i] = view.getFloat32(offset + i * 4 * numChannels, true);
    }
  }

  return { pcmData, sampleRate };
}

// Check and sync from IndexedDB to browser OPFS
async function syncFromIndexedDbToOpfs(fileName: string): Promise<boolean> {
  const cached = await getCachedFile(fileName);
  if (!cached) return false;
  try {
    const root = await navigator.storage.getDirectory();
    const dir = await root.getDirectoryHandle('piper', { create: true });
    const fileHandle = await dir.getFileHandle(fileName, { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(cached);
    await writable.close();
    return true;
  } catch (err) {
    console.warn('[Sync to OPFS notice]:', err);
    return false;
  }
}

// Persist freshly downloaded files from OPFS into IndexedDB
async function syncFromOpfsToIndexedDb(fileName: string): Promise<void> {
  try {
    const root = await navigator.storage.getDirectory();
    const dir = await root.getDirectoryHandle('piper', { create: true });
    const fileHandle = await dir.getFileHandle(fileName);
    const file = await fileHandle.getFile();
    const buffer = await file.arrayBuffer();
    await setCachedFile(fileName, buffer);
  } catch (err) {
    console.warn('[Sync to IndexedDB notice]:', err);
  }
}

// Engine State
let session: TtsSession | null = null;
let activeSessionId = 0;
let currentVoiceId = 'en_US-hfc_female-medium';
let initPromise: Promise<void> | null = null;

async function initEngine(voiceId: string = 'en_US-hfc_female-medium'): Promise<void> {
  if (session && currentVoiceId === voiceId) {
    self.postMessage({
      type: 'READY',
      voiceId,
      sampleRate: 22050,
    });
    return;
  }

  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    try {
      currentVoiceId = voiceId;

      const modelPath = PATH_MAP[voiceId as keyof typeof PATH_MAP] || PATH_MAP['en_US-hfc_female-medium'];
      const onnxFileName = modelPath.split('/').at(-1)!;
      const jsonFileName = `${onnxFileName}.json`;

      self.postMessage({
        type: 'PROGRESS',
        percent: 5,
        status: 'Checking local IndexedDB cache...',
      });

      // 1. Check IndexedDB first
      const onnxInIdb = await syncFromIndexedDbToOpfs(onnxFileName);
      const jsonInIdb = await syncFromIndexedDbToOpfs(jsonFileName);

      if (onnxInIdb && jsonInIdb) {
        self.postMessage({
          type: 'PROGRESS',
          percent: 100,
          status: 'Loaded voice model from IndexedDB cache',
        });
      } else {
        self.postMessage({
          type: 'PROGRESS',
          percent: 15,
          status: 'Downloading neural voice model (approx 20-30MB)...',
        });
      }

      // 2. Initialize TtsSession with progress callback
      session = new TtsSession({
        voiceId: voiceId as any,
        progress: (progress) => {
          const pct = progress.total > 0
            ? Math.min(98, Math.round(15 + (progress.loaded / progress.total) * 83))
            : 50;
          self.postMessage({
            type: 'PROGRESS',
            percent: pct,
            loadedBytes: progress.loaded,
            totalBytes: progress.total,
            status: `Downloading neural voice model: ${pct}%`,
          });
        },
        logger: (text) => {
          // Internal WASM loader logs
        },
        allowLocalModels: true,
        fallbackStrategy: 'auto',
      });

      await session.init();

      // 3. If files were downloaded fresh, persist them in IndexedDB for subsequent instant loads
      if (!onnxInIdb) {
        await syncFromOpfsToIndexedDb(onnxFileName);
      }
      if (!jsonInIdb) {
        await syncFromOpfsToIndexedDb(jsonFileName);
      }

      self.postMessage({
        type: 'READY',
        voiceId,
        sampleRate: 22050,
      });
    } catch (err: any) {
      initPromise = null;
      throw err;
    }
  })();

  return initPromise;
}

// Synthesize text using Piper WASM and return raw PCM float data
async function synthesize(text: string, sessionId: number, utteranceId: string) {
  if (!session) {
    if (initPromise) {
      await initPromise;
    } else {
      await initEngine(currentVoiceId);
    }
  }

  if (!session) {
    throw new Error('TTS Engine is not initialized');
  }

  if (sessionId !== activeSessionId) return;

  const wavBlob = await session.predict(text);

  if (sessionId !== activeSessionId) return;

  const wavBuffer = await wavBlob.arrayBuffer();
  const { pcmData, sampleRate } = wavBufferToFloat32Array(wavBuffer);

  if (sessionId !== activeSessionId) return;

  // Transfer raw Float32Array PCM data to main thread
  (self as any).postMessage(
    {
      type: 'AUDIO_CHUNK',
      pcmData,
      sampleRate,
      sessionId,
      utteranceId,
      text,
    },
    [pcmData.buffer]
  );

  self.postMessage({
    type: 'SYNTHESIS_COMPLETE',
    sessionId,
    utteranceId,
  });
}

// Worker message router
self.onmessage = async (event: MessageEvent) => {
  const { type, voiceId, text, sessionId, utteranceId } = event.data || {};

  try {
    if (type === 'INIT') {
      await initEngine(voiceId || 'en_US-hfc_female-medium');
    } else if (type === 'SYNTHESIZE') {
      activeSessionId = sessionId;
      await synthesize(text, sessionId, utteranceId);
    } else if (type === 'CANCEL') {
      activeSessionId = sessionId + 1;
    }
  } catch (err: any) {
    console.error('[TTS Worker Error]:', err);
    self.postMessage({
      type: 'ERROR',
      message: err?.message || String(err),
      sessionId,
      utteranceId,
    });
  }
};
