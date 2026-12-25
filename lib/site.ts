import type { Metadata } from "next";

export const email = "mhassan.irfan82@gmail.com";
export const socials = {
  GitHub: "https://github.com/hassan-hereee",
  LinkedIn: "https://www.linkedin.com/in/muhammad-hassan-irfan-a97059421/",
};
export const navigation = [
  ["Home", "/"],
  ["Development", "/development"],
  ["Projects", "/projects"],
  ["Trading", "/trading"],
  ["About", "/about"],
] as const;
export const site = new URL(
  process.env.SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
      : "http://localhost:3000"),
);
export function meta(path: string, title: string, description: string): Metadata {
  const fullTitle = title + " | Hassan Irfan";
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      siteName: "Hassan Irfan",
      type: "website",
      images: ["/opengraph-image"],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: ["/opengraph-image"] },
  };
}
