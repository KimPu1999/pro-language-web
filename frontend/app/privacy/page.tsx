import type { Metadata } from "next";
import { LegalPage } from "@/components/public-legal-pages";

export const metadata: Metadata = { title: "Privacy Policy | CodeMaster Academy", description: "Draft Privacy Policy and browser data-handling summary for CodeMaster Academy." };

export default function PrivacyPage() {
  return <LegalPage type="privacy" />;
}
