import { getCollection, getEntry } from "astro:content";

/** All advanced surgical procedures in the Webflow export order (the `order` field). */
export async function getAllAdvancedSurgicalProcedures() {
  const all = await getCollection("advancedSurgicalProcedures");
  return all.sort((a, b) => (a.data.order ?? 999) - (b.data.order ?? 999));
}
export async function getAdvancedSurgicalProcedureBySlug(slug: string) {
  return getEntry("advancedSurgicalProcedures", slug);
}
/** Procedures of one type ("orthopedic" | "soft-tissue"). */
export async function getAdvancedSurgicalProceduresByType(type: string) {
  const all = await getAllAdvancedSurgicalProcedures();
  return all.filter((p) => p.data.procedureType === type);
}
