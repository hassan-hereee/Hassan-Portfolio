import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { email, navigation, socials } from "@/lib/site";
import { BackToTop, CopyEmail } from "./Shell";
import { Particles } from "./Particles";
import { ParticleType } from "./ParticleType";
import { Mark } from "./Identity";
import { Waves } from "./Waves";

export function Footer() {
  return (
    <footer>
      <Waves closing/>
      <div className="wrap">
        <div className="closing">
          <div>
            <h2>
              <Link href="/contact">
                <ParticleType>Let’s talk</ParticleType> <ArrowUpRight aria-hidden="true" />
              </Link>
            </h2>
            <p>Have a project in mind or a role on your team?</p>
            <div className="email-row">
              <a href={"mailto:" + email}>{email}</a>
              <CopyEmail />
            </div>
            <div className="flex gap-7 mt-8">
              {Object.entries(socials).map(([title, url]) => (
                <a
                  href={url}
                  key={title}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-link"
                >
                  {title} <ArrowUpRight size={17} />
                </a>
              ))}
            </div>
          </div>
          <div className="signature">
            <Mark />
            <Particles />
          </div>
        </div>
        <div className="endline">
          <span>© {new Date().getFullYear()} Hassan Irfan</span>
          <nav aria-label="Footer navigation">
            {navigation.map(([title, url]) => (
              <Link key={url} href={url}>
                {title}
              </Link>
            ))}
          </nav>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
