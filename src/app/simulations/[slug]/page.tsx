import { notFound } from "next/navigation";
import { getSimulation, listSimulations } from "../../../server/simulations/catalog";
import { SimulationPlayer } from "../../../features/simulations/simulation-player";
import { getSimulationLab } from "../../../server/simulations/labs";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const simulation = getSimulation((await params).slug);
  return simulation ? { title: simulation.title, description: simulation.summary } : { title: "Simulation not found" };
}

export function generateStaticParams() {
  return listSimulations().map(({ slug }) => ({ slug }));
}

export default async function SimulationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const simulation = getSimulation(slug);
  if (!simulation) notFound();
  return <SimulationPlayer key={slug} simulation={simulation} lab={getSimulationLab(slug)} />;
}
