import { navigation, site } from "@/lib/site";
import { projects } from "@/data/projects";
export default function sitemap() {
  return [
    ...navigation.map(([, url]) => url),
    ...projects.map((p) => "/projects/" + p.slug),
    "/trading/gbpusd",
    "/trading/xauusd",
    "/contact",
  ].map((path) => ({ url: new URL(path, site).href }));
}
