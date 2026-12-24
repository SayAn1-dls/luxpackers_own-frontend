import "server-only";
import { cache } from "react";
import { publicDb } from "./supabase";

export type Destination = {
  id: number; slug: string; name: string; region: "India" | "International"; summary: string; body: string[];
  best_months: string; flight_time: string; currency: string; language: string; photo: string; gallery: string[];
};
export type Trip = {
  id: number; slug: string; name: string; summary: string; route: string[]; nights: number; days: number;
  price_inr: number | null; style: string; highlights: string[]; inclusions: string[]; exclusions: string[];
  itinerary: { title: string; text: string }[]; photo: string; gallery: string[];
  destination: { slug: string; name: string; region: string };
};
export type Departure = {
  id: number; starts_on: string; ends_on: string; seats_total: number; seats_left: number; price_inr: number | null;
  trip: { slug: string; name: string; photo: string; route: string[]; price_inr: number | null };
};

// These run while pages are being built, not on every visit. If the database is briefly away,
// the last good copy of the page keeps being served, so an error here must be thrown, not hidden.
function must<T>({ data, error }: { data: T | null; error: { message: string } | null }): T {
  if (error) throw new Error(`Catalogue: ${error.message}`);
  return data as T;
}

export const getDestinations = cache(async () =>
  must(await publicDb().from("destinations").select("*").order("position")) as Destination[]);

export const getTrips = cache(async () =>
  must(await publicDb().from("trips").select("*, destination:destinations!inner(slug,name,region)").order("position")) as unknown as Trip[]);

export const getDestination = async (slug: string) => (await getDestinations()).find((d) => d.slug === slug);
export const getTrip = async (slug: string) => (await getTrips()).find((t) => t.slug === slug);

export const getDepartures = cache(async () => {
  const today = new Date().toISOString().slice(0, 10);
  return must(await publicDb().from("departures")
    .select("id,starts_on,ends_on,seats_total,seats_left,price_inr,trip:trips!inner(slug,name,photo,route,price_inr)")
    .gte("starts_on", today).order("starts_on").limit(100)) as unknown as Departure[];
});
