const clean = (value: string | undefined) => value?.trim() || "";

export function normalizeSiteUrl(value: string) {
  if (!value) return "";
  try {
    const url = new URL(value);
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.pathname !== "/" ||
      url.search ||
      url.hash
    ) {
      return "";
    }
    return url.origin;
  } catch {
    return "";
  }
}

function externalUrl(value: string | undefined) {
  const url = clean(value);
  if (!url) return "";
  try {
    return new URL(url).protocol === "https:" ? new URL(url).href : "";
  } catch {
    return "";
  }
}

const email = clean(import.meta.env.VITE_COMPANY_EMAIL);
const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const rawSiteUrl = clean(import.meta.env.VITE_SITE_URL);
const phone = clean(import.meta.env.VITE_COMPANY_PHONE);
const phoneLink = phone.replace(/[^\d+*#,;]/g, "");

export const company = {
  name: clean(import.meta.env.VITE_COMPANY_NAME) || "HILLS Trading and Co.",
  description:
    "Engineering procurement and industrial supply, including piping materials, valves, lubricants, heavy-equipment spare parts and transformers. HILLS sources to specification and supports a broad range of project requirements.",
  rawSiteUrl,
  websiteUrl: normalizeSiteUrl(rawSiteUrl),
  email: emailIsValid ? email : "",
  phone: /\d/.test(phoneLink) ? phone : "",
  phoneLink: /\d/.test(phoneLink) ? phoneLink : "",
  whatsapp: clean(import.meta.env.VITE_COMPANY_WHATSAPP).replace(/\D/g, ""),
  address: clean(import.meta.env.VITE_COMPANY_ADDRESS),
  hours: clean(import.meta.env.VITE_COMPANY_HOURS),
  socialLinks: [
    { label: "LinkedIn", href: externalUrl(import.meta.env.VITE_LINKEDIN_URL) },
    { label: "Facebook", href: externalUrl(import.meta.env.VITE_FACEBOOK_URL) },
    { label: "Instagram", href: externalUrl(import.meta.env.VITE_INSTAGRAM_URL) },
  ].filter((link) => link.href),
};
