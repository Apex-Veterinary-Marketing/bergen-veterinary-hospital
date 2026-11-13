// Turns every plain-text mention of the practice's phone number into a call
// link that dials the call-tracking (Twilio) number — so calls from numbers
// typed in CMS copy, blog posts or page text are tracked too. Runs on every
// page at build time (and in dev); the visible text stays exactly as written.
//
// Only text content is touched: never inside <head>, <script>, <style>,
// <textarea>, <title>, <option>, an existing <a>, or any tag's attributes.
// Matches the main number in any common format: (201) 837-3470,
// 201-837-3470, 201.837.3470, 201 837 3470.
import { defineMiddleware } from "astro:middleware";
import { siteInfo } from "./data/site";
import { phoneHref } from "./lib/utils/phone";

const digits = (siteInfo.phoneNumber || "").replace(/\D/g, "").slice(-10);
const pattern = digits.length === 10
  ? new RegExp(`\\(?${digits.slice(0, 3)}\\)?[\\s.-]*${digits.slice(3, 6)}[\\s.-]*${digits.slice(6)}(?!\\d)`, "g")
  : null;
const href = phoneHref(siteInfo);
const SKIP = new Set(["head", "script", "style", "textarea", "title", "option", "a", "noscript", "svg"]);

export function linkPhoneNumbers(html: string): string {
  if (!pattern || !href) return html;
  const parts = html.split(/(<[^>]*>)/);
  const stack: string[] = [];
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (part.startsWith("<")) {
      const m = part.match(/^<\s*(\/)?\s*([a-zA-Z][\w-]*)/);
      if (!m) continue;
      const name = m[2].toLowerCase();
      if (!SKIP.has(name) || part.endsWith("/>")) continue;
      if (m[1]) { const at = stack.lastIndexOf(name); if (at !== -1) stack.length = at; }
      else stack.push(name);
    } else if (!stack.length && part) {
      parts[i] = part.replace(pattern, (num, offset, str) =>
        // don't link a number that's part of a longer digit run
        /\d/.test(str[offset - 1] || "") ? num : `<a href="${href}">${num}</a>`);
    }
  }
  return parts.join("");
}

export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();
  if (!pattern || !(response.headers.get("content-type") || "").includes("text/html")) return response;
  const html = await response.text();
  const headers = new Headers(response.headers);
  headers.delete("content-length");
  return new Response(linkPhoneNumbers(html), { status: response.status, statusText: response.statusText, headers });
});
