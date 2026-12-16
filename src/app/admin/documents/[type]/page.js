import { notFound } from "next/navigation";
import DocumentWorkspace from "@/components/documents/DocumentWorkspace";
import { documentType } from "../../../../../server/portal-documents.mjs";

export default async function DocumentPage({ params, searchParams }) {
  const { type } = await params;
  if (!documentType(type)) notFound();
  const { create } = await searchParams;
  const startInCreateMode = create === "1";
  return <DocumentWorkspace key={`${type}:${startInCreateMode}`} type={type} startInCreateMode={startInCreateMode} />;
}
