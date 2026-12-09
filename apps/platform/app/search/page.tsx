import { GlobalSearch } from "@/components/global-search";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({ title: "Search CodeMaster Academy", description: "Search the local CodeMaster Academy course and learning content index.", path: "/search", index: false });

export default function SearchPage() { return <GlobalSearch />; }
