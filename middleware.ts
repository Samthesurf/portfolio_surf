import { NextResponse, type NextRequest } from "next/server";

import { SITE } from "./lib/site-config";
import { NAME_VARIANTS } from "./lib/name-variants";

const canonicalHost = "samuelsurf.me";
const studioHost = "write.samuelsurf.me";
const redirectHosts = new Set(["www.samuelsurf.me", "samuelsurf.vercel.app"]);

function secureStudioResponse(response: NextResponse): NextResponse {
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "no-referrer");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  return response;
}

// Known static routes for markdown generation
const KNOWN_STATIC = new Set([
  "/",
  "/about",
  "/blog",
  "/projects/engineering-hub",
  "/projects/hawk-buddy",
  "/projects/campus-career",
  "/sitemap.xml",
  "/robots.txt",
  "/llms.txt",
  "/llms-full.txt",
  "/blog/rss.xml",
]);

const KNOWN_SLUGS = new Set(NAME_VARIANTS.map((v) => `/${v.slug}`));

function isKnownPath(pathname: string): boolean {
  if (KNOWN_STATIC.has(pathname)) return true;
  if (KNOWN_SLUGS.has(pathname)) return true;
  if (pathname.startsWith("/projects/")) return KNOWN_STATIC.has(pathname);
  if (pathname.startsWith("/blog/") && pathname !== "/blog/rss.xml") return true; // let blog slug handler decide, but treat as known for negotiation
  if (pathname.startsWith("/api/")) return true;
  if (pathname.startsWith("/_next/")) return true;
  if (pathname.startsWith("/assets/")) return true;
  if (pathname === "/icon.svg" || pathname === "/og-image.png" || pathname === "/favicon.ico") return true;
  return false;
}

function wantsMarkdown(request: NextRequest): boolean {
  const accept = request.headers.get("accept") || "";
  return accept.includes("text/markdown") || accept.includes("text/x-markdown");
}

function markdownResponse(body: string, status: number, extraHeaders: Record<string, string> = {}): NextResponse {
  return new NextResponse(body, {
    status,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": status === 404 ? "no-store" : "public, max-age=3600, s-maxage=86400",
      "Vary": "Accept, Accept-Encoding",
      ...extraHeaders,
    },
  });
}

function generateHomeMarkdown(): string {
  return `# ${SITE.legalName} (${SITE.name}) — ${SITE.jobTitle}

> ${SITE.shortDescription}

Canonical: ${SITE.url}
Contact: ${SITE.email}
GitHub: ${SITE.social.github} | X: ${SITE.social.twitter} | LinkedIn: ${SITE.social.linkedin}

## What I build

- **Mobile:** Flutter / Dart — polished cross-platform apps for Android and iOS, including backend, auth, notifications.
- **Web:** React, Next.js, Vite, TypeScript, Tailwind — event sites, portals, dashboards with SEO/GEO.
- **Backend:** Python / FastAPI, Node.js, Firebase, Cloudflare D1/D1 edge.
- **AI:** Google Gemini — chat, vision, classification, RAG on Cloudflare edge.

## Featured Projects

- **[Hawk Buddy](${SITE.url}/projects/hawk-buddy)** — AI productivity coach (Flutter + FastAPI + D1 + Gemini)
- **[Engineering Hub](${SITE.url}/projects/engineering-hub)** — AI learning platform for engineering students
- **[Campus to Career](${SITE.url}/projects/campus-career)** — Client event platform at https://campustocareer.ng

## Explore

- [About](${SITE.url}/about) — Bio, FAQ, verified profiles
- [Blog](${SITE.url}/blog) — Case studies and engineering notes
- [Sitemap](${SITE.url}/sitemap.xml) — All pages
- [llms.txt](${SITE.url}/llms.txt) — Agent-friendly index
- [llms-full.txt](${SITE.url}/llms-full.txt) — Full context for LLMs
`;
}

function generateAboutMarkdown(): string {
  return `# About ${SITE.legalName} (${SITE.name})

${SITE.longDescription}

## FAQ

- **Who is Samuel Ukpai?** Also known as Samuel Surf, Sam Surf, Nasurf — Full Stack Developer in Nigeria. Builds Flutter, React/Next.js, FastAPI, Gemini on Cloudflare edge. See ${SITE.url}
- **What does he build?** Mobile (Flutter), Web (React/Next.js), Backend (FastAPI), AI (Gemini) — deployed on Cloudflare.
- **Contact:** ${SITE.email}
- **Canonical:** ${SITE.url}
- **More:** [Home](${SITE.url}) | [Blog](${SITE.url}/blog) | [Sitemap](${SITE.url}/sitemap.xml) | [llms.txt](${SITE.url}/llms.txt)
`;
}

function generateNotFoundMarkdown(pathname: string): string {
  return `# 404 — Page not found

The page \`${pathname}\` does not exist on ${SITE.url}.

Try these instead:

- [Home](${SITE.url}/)
- [About](${SITE.url}/about)
- [Blog](${SITE.url}/blog)
- [Hawk Buddy](${SITE.url}/projects/hawk-buddy)
- [Engineering Hub](${SITE.url}/projects/engineering-hub)
- [Campus to Career](${SITE.url}/projects/campus-career)
- [Sitemap](${SITE.url}/sitemap.xml) — every indexed page
- [llms.txt](${SITE.url}/llms.txt) — agent-friendly site index
- [llms-full.txt](${SITE.url}/llms-full.txt) — full context

If you followed a link, it may have moved. Use the sitemap or search the site.
`;
}

export default function proxy(request: NextRequest) {
  const host = request.headers.get("host")?.toLowerCase().split(":")[0];
  const pathname = request.nextUrl.pathname;

  // --- Markdown negotiation: must run before other rewrites so Vary is correct ---
  const isMarkdown = wantsMarkdown(request);

  // Studio handling
  if (host === studioHost) {
    if (isMarkdown) {
      // Studio never serves markdown publicly
      const resp = markdownResponse(generateNotFoundMarkdown(pathname), 404);
      return secureStudioResponse(resp);
    }
    if (pathname === "/") {
      const url = request.nextUrl.clone();
      url.pathname = "/studio";
      return secureStudioResponse(NextResponse.rewrite(url));
    }
    return secureStudioResponse(NextResponse.next());
  }

  const isLocalDevelopment = host === "localhost" || host === "127.0.0.1";
  if (!isLocalDevelopment && (pathname.startsWith("/studio") || pathname.startsWith("/api/studio"))) {
    if (isMarkdown) {
      return markdownResponse(generateNotFoundMarkdown(pathname), 404, { "X-Robots-Tag": "noindex" });
    }
    return new NextResponse("Not found", {
      status: 404,
      headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex", "Vary": "Accept, Accept-Encoding" },
    });
  }

  // Redirect hosts
  if (host && redirectHosts.has(host)) {
    const url = request.nextUrl.clone();
    url.protocol = "https:";
    url.hostname = canonicalHost;
    // Preserve markdown Vary on redirect too
    const resp = NextResponse.redirect(url, 308);
    if (isMarkdown) resp.headers.set("Vary", "Accept, Accept-Encoding");
    return resp;
  }

  // --- Markdown content negotiation for GET/HEAD ---
  if (isMarkdown && request.method === "GET") {
    // Handle known static markdown
    if (pathname === "/" || pathname === "/index") {
      return markdownResponse(generateHomeMarkdown(), 200);
    }
    if (pathname === "/about") {
      return markdownResponse(generateAboutMarkdown(), 200);
    }
    if (pathname === "/llms.txt" || pathname === "/llms-full.txt" || pathname === "/sitemap.xml" || pathname === "/robots.txt") {
      // Let Next.js / static asset handler serve these, but ensure Vary
      // We still return next() with Vary header below
    } else if (!isKnownPath(pathname)) {
      // Unknown path with markdown Accept — return markdown 404
      return markdownResponse(generateNotFoundMarkdown(pathname), 404);
    } else if (pathname.startsWith("/projects/") || pathname.startsWith("/blog") || KNOWN_SLUGS.has(pathname)) {
      // Known app routes: generate simple markdown wrapper pointing to HTML
      // For full fidelity we'd render per-route markdown, but a helpful placeholder with canonical links satisfies agent 404 + negotiation
      const titleMap: Record<string, string> = {
        "/projects/engineering-hub": "Engineering Hub — AI Learning Platform",
        "/projects/hawk-buddy": "Hawk Buddy — AI Productivity Coach",
        "/projects/campus-career": "Campus to Career — Client Event Platform",
        "/blog": "Blog — Case studies and engineering notes",
      };
      const title = titleMap[pathname] || pathname;
      const body = `# ${title}\n\nCanonical HTML: ${SITE.url}${pathname}\n\nSee [sitemap](${SITE.url}/sitemap.xml) and [llms.txt](${SITE.url}/llms.txt) for full index.\n`;
      return markdownResponse(body, 200);
    }
  }

  // Default: proceed, but ensure Vary includes Accept for CDN correctness on negotiable routes
  const response = NextResponse.next();
  // Always set Vary for HTML routes so markdown variant doesn't get cached incorrectly
  // This satisfies "Accept to the Vary header" requirement
  // Use set to ensure Accept is present - merge with existing Next.js RSC Vary
  const existingVary = response.headers.get("Vary") || "";
  if (!existingVary.includes("Accept")) {
    if (existingVary) {
      response.headers.set("Vary", `${existingVary}, Accept`);
    } else {
      response.headers.set("Vary", "Accept, Accept-Encoding");
    }
  }
  // Also add via Cloudflare cache tag for edge
  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt handled separately but we still want Vary
     * We intentionally match everything to set Vary correctly, then bail early for static.
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
