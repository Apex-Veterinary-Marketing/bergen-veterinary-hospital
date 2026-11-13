import { getCollection, getEntry } from "astro:content";

/** All services in the live Webflow list order (the `order` field). */
export async function getAllServices() {
  const all = await getCollection("services");
  return all.sort((a, b) => (a.data.order ?? 999) - (b.data.order ?? 999));
}
export async function getServiceBySlug(slug: string) {
  return getEntry("services", slug);
}
export async function getFeaturedServices() {
  const all = await getAllServices();
  return all.filter((s) => s.data.featured);
}
export async function getServicesByCategory(categorySlug: string) {
  const all = await getAllServices();
  return all.filter((s) => s.data.serviceCategory.some((ref) => ref.id === categorySlug));
}
