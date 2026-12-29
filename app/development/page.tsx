import { Architecture } from "@/components/Explore";
import { Work } from "@/components/Work";
import { PageTitle } from "@/components/PageTitle";
import { meta } from "@/lib/site";
import { ParticleType } from "@/components/ParticleType";

export const metadata = meta(
  "/development",
  "Development",
  "How Hassan builds full stack products with React, Next.js, Node.js, databases and cloud infrastructure.",
);
export default function Development() {
  return (
    <>
      <div className="wrap page-head">
        <PageTitle title="Development" form="stack" />
        <p>
          I’m a full stack developer. I build web products, from the first interaction in a browser to
          the data model behind it.
        </p>
      </div>
      <Architecture />
      <section className="contrast band">
        <div className="wrap duo">
          <h2 className="title"><ParticleType>How I build</ParticleType></h2>
          <div className="prose-list">
            <section>
              <h3>Start with the problem</h3>
              <p>
                I map the smallest useful journey through the product. For a puzzle, that means getting
                from the lobby to a playable board.
              </p>
            </section>
            <section>
              <h3>Design for change</h3>
              <p>
                I separate interface state, product rules and persistence. Clear boundaries make it
                easier to debug one layer, validate inputs and scale the parts that need it.
              </p>
            </section>
            <section>
              <h3>Test the experience</h3>
              <p>
                I check how a page feels on a phone, what happens on a slow connection and whether the
                workflow makes sense with a keyboard.
              </p>
            </section>
            <section>
              <h3>Keep learning</h3>
              <p>
                My current interests include AI-assisted development, SaaS architecture and how
                cybersecurity shapes everyday engineering decisions.
              </p>
            </section>
          </div>
        </div>
      </section>
      <Work placement="development" />
    </>
  );
}
