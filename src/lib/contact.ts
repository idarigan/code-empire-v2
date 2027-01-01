/**
 * Code Empire - Contact helpers
 *
 * Mail draft and map link builders for the contact page.
 */

import { contactInfo } from "@/config/site";

export function openMailDraft(subject: string, body: string): void {
  const query = `subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.location.href = `mailto:${contactInfo.email}?${query}`;
}

export const mapUrl =
  "https://neshan.org/maps/places/857f86f3542705dc26adad3e2acfd6bc#c35.759-51.339-20z-0p";

export const mapEmbedUrl =
  "https://neshan.org/maps/iframe/places/857f86f3542705dc26adad3e2acfd6bc#c35.759-51.339-20z-0p/35.75863025422443/51.339201943998916";
