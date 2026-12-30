import { notFound } from "next/navigation";
import { publicPracticeMission } from "../../../domain/practice/schema";
import { PracticeWorkspace } from "../../../features/practice/practice-workspace";
import { getPracticeMission, listPracticeMissions } from "../../../server/missions/practice-catalog";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const mission = getPracticeMission((await params).slug);
  return mission ? { title: mission.title, description: mission.brief } : { title: "Mission not found" };
}

export function generateStaticParams() {
  return listPracticeMissions().map(({ slug }) => ({ slug }));
}

export default async function PracticePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const mission = getPracticeMission(slug);
  if (!mission) notFound();
  return <PracticeWorkspace key={slug} mission={publicPracticeMission(mission)} />;
}
