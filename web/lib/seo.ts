import type { Metadata } from "next";
import { SITE_URL } from "@/lib/siteConfig";

const OG_IMAGE = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "DiaryLex legal practice platform",
};

function withoutBrandSuffix(value: string): string {
  return value.replace(/(?:\s*\|\s*DiaryLex)+\s*$/i, "").trim();
}

export function createPageMetadata(input: Metadata): Metadata {
  const rawTitle = typeof input.title === "string" ? input.title : "DiaryLex";
  const title = withoutBrandSuffix(rawTitle);
  const description = input.description ?? "DiaryLex court hearing diary and case management for Pakistani advocates.";
  const canonicalInput = input.alternates?.canonical;
  const path = typeof canonicalInput === "string"
    ? new URL(canonicalInput, SITE_URL()).pathname
    : "/";
  const canonical = SITE_URL(path);
  const existingOpenGraph = (input.openGraph ?? {}) as Record<string, unknown>;
  const existingTwitter = (input.twitter ?? {}) as Record<string, unknown>;
  const socialTitle = typeof existingOpenGraph.title === "string"
    ? withoutBrandSuffix(existingOpenGraph.title)
    : title;
  const socialDescription = typeof existingOpenGraph.description === "string"
    ? existingOpenGraph.description
    : description;
  const rawImages = existingOpenGraph.images;
  const images = Array.isArray(rawImages) ? rawImages : rawImages ? [rawImages] : [OG_IMAGE];
  const imageUrls = images.map((image) => {
    if (typeof image === "string" || image instanceof URL) return image;
    if (image && typeof image === "object" && "url" in image) {
      const url = (image as { url?: string | URL }).url;
      if (url) return url;
    }
    return "/og.png";
  });

  return {
    ...input,
    title,
    alternates: { ...input.alternates, canonical },
    openGraph: {
      ...existingOpenGraph,
      title: `${socialTitle} | DiaryLex`,
      description: socialDescription,
      url: canonical,
      siteName: "DiaryLex",
      images,
      type: typeof existingOpenGraph.type === "string" ? existingOpenGraph.type : "website",
    } as Metadata["openGraph"],
    twitter: {
      ...existingTwitter,
      card: existingTwitter.card ?? "summary_large_image",
      title: typeof existingTwitter.title === "string"
        ? `${withoutBrandSuffix(existingTwitter.title)} | DiaryLex`
        : `${socialTitle} | DiaryLex`,
      description: typeof existingTwitter.description === "string"
        ? existingTwitter.description
        : socialDescription,
      images: existingTwitter.images ?? imageUrls,
    } as Metadata["twitter"],
  };
}
