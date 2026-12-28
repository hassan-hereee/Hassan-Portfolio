import { ModeShape } from "./ModeShape";
import { TraceLine } from "./Signal";
import { Waves } from "./Waves";

const forms = { stack: 0, candles: 1, shield: 2, knot: 3 };

export function PageTitle({ title, form }: {
  title: string;
  form?: keyof typeof forms | "trace";
}) {
  return (
    <>
      <div className="head-art" data-form={form} aria-hidden="true">
        <Waves />
        {form && <div className="head-shape">
          {form === "trace" ? <TraceLine /> : <ModeShape mode={forms[form]} />}
        </div>}
      </div>
      <h1 className="display" aria-label={title}>
        {title.split("\n").map(line => (
          <span className="title-line" aria-hidden="true" key={line}>
            {Array.from(line, (ch, i) => (
              <span key={i} style={{ animationDelay: `${i * 22}ms` }}>{ch}</span>
            ))}
          </span>
        ))}
      </h1>
    </>
  );
}
