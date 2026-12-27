import { getCollection } from "astro:content";
import { routes, type Locale } from "@/i18n/copy";

export async function getProjectPaths(locale: Locale) {
  const alternate = routes[locale === "fr" ? "en" : "fr"].projects;
  const entries = await getCollection(
    "projects",
    ({ data }) => data.locale === locale && data.publication !== "draft",
  );

  return entries.map((entry) => ({
    params: { slug: entry.data.slug },
    props: { locale, entry, alternatePath: `${alternate}${entry.data.slug}/` },
  }));
}
