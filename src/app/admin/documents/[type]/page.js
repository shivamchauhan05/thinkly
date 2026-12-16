import { notFound } from "next/navigation";
import DocumentWorkspace from "@/components/documents/DocumentWorkspace";
import { documentType } from "../../../../../server/portal-documents.mjs";

export default async function DocumentPage({ params }) {
  const { type } = await params;
  if (!documentType(type)) notFound();
  return <DocumentWorkspace key={type} type={type} />;
}
