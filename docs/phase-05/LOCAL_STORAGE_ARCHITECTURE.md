# Local storage architecture

`lib/learning/types.ts` defines stable-ID records and schema version `1`. `lib/learning/storage.ts` provides SSR-safe load/save, validation, duplicate-resistant bookmarks, lesson/exercise progress helpers, and storage-event synchronization.

The current state is compact enough for LocalStorage. Draft code uses a namespaced key per exercise. Quota/private-mode failures fall back to in-memory UI behavior rather than breaking the reader. Browser-only APIs are accessed inside client components/effects or event handlers.
