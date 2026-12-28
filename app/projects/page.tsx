import { meta } from "@/lib/site";
import { Films } from "@/components/Projects";
import { Work } from "@/components/Work";
import { PageTitle } from "@/components/PageTitle";

export const metadata = meta(
  "/projects",
  "Projects",
  "Explore Puzzroo, CrushSVG and Priority Plus through product demonstrations and engineering case studies.",
);
export default function ProjectsPage() {
  return (
    <>
      <div className="wrap page-head">
        <PageTitle title="Projects" form="knot" />
        <p>Three products, from a daily puzzle to an image converter and a loan inquiry.</p>
      </div>
      <Work placement="projects" />
      <Films />
    </>
  );
}
