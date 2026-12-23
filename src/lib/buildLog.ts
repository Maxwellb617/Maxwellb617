import type { BuildLogEntry } from '../builds/types.ts'

const DB_NAME = 'trace-build-log'
const STORE = 'entries'
const VERSION = 1

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: 'id' })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('The Build log could not open.'))
  })
}

export async function listBuildLog(): Promise<BuildLogEntry[]> {
  const db = await openDb()
  try {
    const entries = await new Promise<BuildLogEntry[]>((resolve, reject) => {
      const request = db.transaction(STORE, 'readonly').objectStore(STORE).getAll()
      request.onsuccess = () => resolve((request.result as BuildLogEntry[]) ?? [])
      request.onerror = () => reject(request.error ?? new Error('The Build log could not be read.'))
    })
    return entries.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  } finally {
    db.close()
  }
}

export async function saveBuildLogEntry(entry: BuildLogEntry): Promise<void> {
  const db = await openDb()
  try {
    await new Promise<void>((resolve, reject) => {
      const request = db.transaction(STORE, 'readwrite').objectStore(STORE).put(entry)
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error ?? new Error('The Build log could not be saved.'))
    })
  } finally {
    db.close()
  }
}
