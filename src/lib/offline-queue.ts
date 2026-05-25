/**
 * Offline write queue — stores failed mutations in IndexedDB
 * and replays them when the browser comes back online.
 */

const DB_NAME = "flowtrack-offline";
const STORE_NAME = "write-queue";
const DB_VERSION = 1;

interface QueuedWrite {
  id?: number;
  table: string;
  operation: "insert" | "update" | "delete";
  payload: Record<string, unknown>;
  filter?: Record<string, unknown>;
  timestamp: number;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, {
          keyPath: "id",
          autoIncrement: true,
        });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

/** Enqueue a write for later replay */
export async function enqueueWrite(
  table: string,
  operation: QueuedWrite["operation"],
  payload: Record<string, unknown>,
  filter?: Record<string, unknown>
): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(STORE_NAME, "readwrite");
  tx.objectStore(STORE_NAME).add({
    table,
    operation,
    payload,
    filter,
    timestamp: Date.now(),
  } satisfies Omit<QueuedWrite, "id">);
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

/** Read all queued writes */
export async function getQueuedWrites(): Promise<QueuedWrite[]> {
  const db = await openDB();
  const tx = db.transaction(STORE_NAME, "readonly");
  const req = tx.objectStore(STORE_NAME).getAll();
  const result = await new Promise<QueuedWrite[]>((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  db.close();
  return result;
}

/** Remove a successfully replayed write */
export async function removeWrite(id: number): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(STORE_NAME, "readwrite");
  tx.objectStore(STORE_NAME).delete(id);
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

/** Replay all queued writes against Supabase */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function replayQueue(supabase: any): Promise<number> {
  const writes = await getQueuedWrites();
  let synced = 0;

  for (const w of writes) {
    let error: unknown = null;

    try {
      if (w.operation === "insert") {
        const res = await supabase.from(w.table).insert(w.payload);
        error = res.error;
      } else if (w.operation === "update" && w.filter) {
        const res = await supabase
          .from(w.table)
          .update(w.payload)
          .match(w.filter);
        error = res.error;
      } else if (w.operation === "delete" && w.filter) {
        const res = await supabase.from(w.table).delete().match(w.filter);
        error = res.error;
      }
    } catch {
      // Network still down — stop replaying
      break;
    }

    if (!error && w.id != null) {
      await removeWrite(w.id);
      synced++;
    }
  }

  return synced;
}

/** Number of pending writes */
export async function queueSize(): Promise<number> {
  const writes = await getQueuedWrites();
  return writes.length;
}
