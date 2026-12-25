import { meta } from "@/lib/site";
import { ProjectIndex, Films } from "@/components/Projects";

export const metadata = meta(
  "/projects",
  "Projects",
  "Explore Puzzroo, CrushSVG and Priority Plus through product demonstrations and engineering case studies.",
);
export default function ProjectsPage() {
  return (
    <>
      <div className="wrap page-head">
        <h1 className="display">Projects</h1>
        <p>Three products, from a daily puzzle to an image converter and a loan inquiry.</p>
      </div>
      <ProjectIndex />
      <Films />
    </>
  );
}
