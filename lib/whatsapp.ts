import { siteSettings } from "../content/site-settings";

// The one wa.me link for the site: number digits plus the prefilled opener.
export function whatsappHref(): string {
  const digits = siteSettings.whatsappNumber.replace(/[^\d]/g, "");
  return "https://wa.me/" + digits + "?text=" + encodeURIComponent(siteSettings.whatsappOpener);
}
