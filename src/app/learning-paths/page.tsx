import { LearningPaths } from "../../features/learning/learning-paths";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Learning paths",
  description: "Follow guided DevOps study sequences and track your local progress.",
};

export default function LearningPathsPage() {
  return <LearningPaths />;
}
