import { getCollection, getEntry } from "astro:content";

export async function getAllDoctors() {
  const all = await getCollection("doctors");
  return all.sort((a, b) => (a.data.order ?? 999) - (b.data.order ?? 999));
}
export async function getDoctorBySlug(slug: string) {
  return getEntry("doctors", slug);
}
export async function getHomeDoctors() {
  const all = await getAllDoctors();
  return all.filter((d) => d.data.showOnHome);
}
