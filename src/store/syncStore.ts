import { create } from 'zustand';
import { SyncQueueItem } from '@/types/domain';

interface SyncState {
  isOnline: boolean;
  lastSyncedAt: string | null;
  queue: SyncQueueItem[];
  setOnline: (online: boolean) => void;
  enqueue: (item: Omit<SyncQueueItem, 'id' | 'created_at' | 'attempts' | 'status'>) => void;
  markSynced: (ids: string[]) => void;
  markConflict: (id: string, message: string) => void;
  resolveConflictKeepLocal: (id: string) => void;
  clearSynced: () => void;
  /** Tira da fila o que pertence a um paciente excluído. */
  dropPatient: (patientId: string) => void;
}

export const useSyncStore = create<SyncState>((set) => ({
  isOnline: true,
  lastSyncedAt: new Date().toISOString(),
  queue: [],
  setOnline: (isOnline) => set({ isOnline }),
  enqueue: (item) =>
    set((s) => ({
      queue: [
        ...s.queue,
        {
          ...item,
          id: `sync-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          created_at: new Date().toISOString(),
          attempts: 0,
          status: 'pending',
        },
      ],
    })),
  markSynced: (ids) =>
    set((s) => ({
      lastSyncedAt: new Date().toISOString(),
      queue: s.queue.map((q) => (ids.includes(q.id) ? { ...q, status: 'synced' } : q)),
    })),
  markConflict: (id, conflict_message) =>
    set((s) => ({
      queue: s.queue.map((q) =>
        q.id === id ? { ...q, status: 'conflict', conflict_message } : q
      ),
    })),
  resolveConflictKeepLocal: (id) =>
    set((s) => ({
      queue: s.queue.map((q) =>
        q.id === id ? { ...q, status: 'pending', conflict_message: null } : q
      ),
    })),
  dropPatient: (patientId) =>
    set((s) => ({
      queue: s.queue.filter((q) => q.entity_id !== patientId && (q.payload as { patient_id?: string } | null)?.patient_id !== patientId),
    })),
  clearSynced: () => set((s) => ({ queue: s.queue.filter((q) => q.status !== 'synced') })),
}));
