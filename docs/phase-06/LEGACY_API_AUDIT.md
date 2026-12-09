# Legacy API audit

The new Admin Studio inventory and storage paths use static loaders and browser storage; they do not require `/api/v1`, localhost backend URLs, or secrets. Existing unrelated platform routes still contain legacy backend/provider integrations and were preserved per the request. They require a separate migration decision and are not silently rewritten by Phase 06.
