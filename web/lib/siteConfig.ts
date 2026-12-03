import siteConfig from "./siteConfig.json";

export const SITE_ORIGIN = siteConfig.origin;
export const SITE_URL = (path = "/") => new URL(path, SITE_ORIGIN).toString();

/** Add founder-approved biography and profile URLs when available. */
export const FOUNDER_PROFILE = {
  name: "Muhammad Muzammal",
  jobTitle: "Founder",
  // TODO: Fill only with founder-approved biography copy.
  bio: "",
  // TODO: Add only public profile URLs supplied by the founder.
  sameAs: [] as string[],
};

export const SITE = {
  name: "DiaryLex",
  legalName: "DiaryLex Technologies Ltd.",
  tagline: "Intelligent Case Management & Court Hearing Diary for Modern Law Practices",
  domain: new URL(SITE_ORIGIN).hostname,
  whatsapp: "+92 341 7359571", // Legal operations help line / WhatsApp
  phone: "+92 341 7359571",
  email: "supportdiarylex@gmail.com",
  trialDays: 0,
  social: { twitter: "https://twitter.com/diarylex", linkedin: "https://linkedin.com/company/diarylex" },
  /** Set to true only after real reviews are added */
  SHOW_REVIEWS: false,
};

export function whatsappLink(msg = "Hello") {
  const num = SITE.whatsapp.replace(/[^0-9]/g, "");
  return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
}

export function phoneLink() {
  const num = SITE.phone.replace(/[^0-9]/g, "");
  return `tel:+${num}`;
}
