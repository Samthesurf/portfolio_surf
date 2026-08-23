import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

test("ThemeProvider renders children on server (SSR not blocked)", () => {
  const src = fs.readFileSync(path.join(process.cwd(), "components/ThemeContext.tsx"), "utf8");
  assert.doesNotMatch(src, /if\s*\(\s*!mounted\s*\)\s*\{[\s\S]*?return\s+null/);
  assert.match(src, /<ThemeContext\.Provider/);
});

test("404 page contains H1 and agent links", () => {
  const src = fs.readFileSync(path.join(process.cwd(), "app/not-found.tsx"), "utf8");
  assert.match(src, /<h1/);
  assert.match(src, /sitemap\.xml/);
  assert.match(src, /llms\.txt/);
  assert.match(src, /llms-full\.txt/);
});

test("homepage H1 contains brand for discoverability", () => {
  const src = fs.readFileSync(path.join(process.cwd(), "app/page.tsx"), "utf8");
  assert.match(src, /<h1/);
  assert.match(src, /Samuel Surf|sr-only/);
});

test("name variant route uses dynamicParams false for proper 404s", () => {
  const src = fs.readFileSync(path.join(process.cwd(), "app/[slug]/page.tsx"), "utf8");
  assert.match(src, /dynamicParams\s*=\s*false/);
});

test("proxy handles markdown negotiation with correct Vary", () => {
  const src = fs.readFileSync(path.join(process.cwd(), "proxy.ts"), "utf8");
  assert.match(src, /text\/markdown/);
  assert.match(src, /Vary/);
  assert.match(src, /Accept, Accept-Encoding/);
  assert.match(src, /generateNotFoundMarkdown|404/);
});

test("_headers sets Vary for CDN correctness", () => {
  const src = fs.readFileSync(path.join(process.cwd(), "public/_headers"), "utf8");
  assert.match(src, /Vary:\s*Accept, Accept-Encoding/);
});

test("llms.txt has when-to-use agent guidance", () => {
  const src = fs.readFileSync(path.join(process.cwd(), "public/llms.txt"), "utf8");
  assert.match(src, /When to use/i);
  assert.match(src, /Reach for Samuel Surf/);
  assert.match(src, /Not a fit/);
  assert.match(src, /sitemap\.xml/);
});

test("built homepage has H1 and 500+ chars in raw HTML", () => {
  const htmlPath = path.join(process.cwd(), ".next/server/app/index.html");
  if (!fs.existsSync(htmlPath)) {
    // Skip if not built yet
    return;
  }
  const html = fs.readFileSync(htmlPath, "utf8");
  assert.match(html, /<h1/);
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/);
  assert.ok(bodyMatch, "no body tag");
  const text = bodyMatch[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  assert.ok(text.length > 500, `body text too short: ${text.length}`);
});

test("built 404 has H1", () => {
  const htmlPath = path.join(process.cwd(), ".next/server/app/_not-found.html");
  if (!fs.existsSync(htmlPath)) return;
  const html = fs.readFileSync(htmlPath, "utf8");
  assert.match(html, /<h1/);
});
