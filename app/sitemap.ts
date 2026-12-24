import type { MetadataRoute } from "next";
import { stories } from "@/content/stories";
import { getDestinations, getTrips } from "@/lib/catalogue";

export const revalidate = 86400;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.SITE_URL || "http://localhost:3000";
  const [places, trips] = await Promise.all([getDestinations(), getTrips()]);
  return ["", "/destinations", "/trips", "/group-trips", "/experiences", "/stories", "/tips", "/about", "/contact", "/internship", "/support",
    ...places.map((p) => `/destinations/${p.slug}`), ...trips.map((t) => `/trips/${t.slug}`), ...stories.map((s) => `/stories/${s.slug}`),
  ].map((path) => ({ url: base + path }));
}
