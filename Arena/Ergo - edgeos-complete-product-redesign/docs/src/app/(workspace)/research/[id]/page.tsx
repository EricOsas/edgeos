import { notFound } from "next/navigation";
import { getCatalog } from "@/lib/data";
import { getResearch, getResearchNotes } from "@/lib/server-data";
import { ResearchCaseEditor } from "@/components/research-case-editor";

export const dynamic = "force-dynamic";
export const metadata = { title: "Research case" };

export default async function ResearchCasePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = await getResearch(id);
  if (!item) notFound();
  const [notes, strategies] = await Promise.all([getResearchNotes(id), Promise.resolve(getCatalog())]);
  return <ResearchCaseEditor item={item} notes={notes} strategies={strategies} />;
}
