# Admin architecture

`/admin` is a client-facing authoring workspace layered over the verified static export. Server components read published inventory; client components write only to browser storage. Published source files, learner progress, bookmarks, and notes are not mutated.

The boundary is deliberate: `lib/admin/inventory.ts` reads existing loaders, `lib/admin/storage.ts` owns local persistence, `lib/admin/validation.ts` checks draft safety, and `lib/admin/export.ts` creates a review package. No admin route uses a new backend API or secret.
