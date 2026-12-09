"use client";
import { useEffect, useState } from "react";
import { offlineStorageEstimate } from "@/lib/offline/storage";
export function useStorageEstimate() { const [estimate, setEstimate] = useState<StorageEstimate>({ usage: 0, quota: 0 }); useEffect(() => { let active = true; void offlineStorageEstimate().then((value) => { if (active) setEstimate({ usage: value.usage ?? 0, quota: value.quota ?? 0 }); }); return () => { active = false; }; }, []); return estimate; }
