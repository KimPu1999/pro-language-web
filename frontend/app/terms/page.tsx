import type { Metadata } from "next";
import { LegalPage } from "@/components/public-legal-pages";

export const metadata: Metadata = { title: "Terms of Service | CodeMaster Academy", description: "Draft Terms of Service for the CodeMaster Academy learning platform." };

export default function TermsPage() {
  return <LegalPage type="terms" />;
}
