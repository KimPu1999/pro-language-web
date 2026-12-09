"use client";
import { ConnectionStatus } from "./connection-status";
import { UpdateNotification } from "./update-notification";
export function PwaProvider({ children }: { children: React.ReactNode }) { return <>{children}<ConnectionStatus /><UpdateNotification /></>; }
