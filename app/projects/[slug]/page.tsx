import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, ArrowLeft } from "lucide-react";
import { meta, site } from "@/lib/site";
import { projects, screen } from "@/data/projects";
import { Compare, Walkthrough, PuzzleDiagram } from "@/components/Projects";
import { LoanDemo, PuzzleSession } from "@/components/ProjectDemos";
import { PageTitle } from "@/components/PageTitle";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();
  return meta("/projects/" + slug, project.name + " case study", project.description);
}
export default async function CaseStudy({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  const schema = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.name,
    description: project.description,
    creator: { "@type": "Person", name: "Hassan Irfan" },
    image: new URL(screen(slug), site).href,
    url: new URL("/projects/" + slug, site).href,
    ...(project.url && { sameAs: project.url }),
  };
  return (
    <article className="wrap study">
      <script type="application/ld+json">{JSON.stringify(schema).replace(/</g, "\\u003c")}</script>
      <div className="page-head">
        <Link href="/projects" className="text-link">
          <ArrowLeft size={17} /> Projects
        </Link>
        <PageTitle title={project.name} form="trace" />
        <p>{project.description}</p>
        {project.url && (
          <a href={project.url} className="text-link" target="_blank" rel="noopener noreferrer">
            Visit {project.name}{slug === "puzzroo" ? " beta" : ""} <ArrowUpRight size={18} />
          </a>
        )}
      </div>
      <Walkthrough project={project} />
      <div className="study-body band">
        <aside>
          <h2>{project.category}</h2>
          <p>{project.tech.join(" · ")}</p>
        </aside>
        <div>
          {project.story.map(([title, copy], i) => (
            <div key={title}>
              <section className="prose">
                <h2>{title}</h2>
                <p>{copy}</p>
              </section>
              {i === 1 && slug === "crushsvg" && <Compare />}
              {i === 1 && slug === "puzzroo" && <PuzzleSession />}
              {i === 2 && slug === "puzzroo" && <PuzzleDiagram />}
              {i === 1 && slug === "priority-plus" && <LoanDemo />}
            </div>
          ))}
        </div>
      </div>
      <Link className="next-study" href={"/projects/" + next.slug}>
        <span className="mono">Next project</span>
        <span>
          {next.name} <ArrowRight />
        </span>
      </Link>
    </article>
  );
}
