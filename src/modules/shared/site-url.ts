// Catalog media saved before the site moved to its own domain still carries the
// retired host. Rewrite those URLs to the current domain so rows already stored
// in the database keep rendering without a data migration.
export const siteOrigin = 'https://studenthubeg.tech';
const retiredHosts = new Set(['student-hub-egypt.vercel.app']);
export function siteMediaUrl(value: string) {
  if (!value) return value;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return value;
  }
  if (!retiredHosts.has(url.hostname)) return value;
  return siteOrigin + url.pathname + url.search + url.hash;
}
export function siteMediaUrls(values: string[]) {
  return values.map(siteMediaUrl);
}
