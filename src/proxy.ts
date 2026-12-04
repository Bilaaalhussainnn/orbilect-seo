import { NextResponse, type NextRequest } from "next/server";
import { legacyImageTarget } from "./lib/legacy-image";
import { getPublishedPosts } from "./app/blogs/blog-data";

const publishedBlogs = new Set(getPublishedPosts().map(post => "/blogs/" + post.slug));
export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/_next/image") {
    const target = legacyImageTarget(request.nextUrl.searchParams.get("url"));
    if (!target) return new NextResponse("Unknown image", { status: 404 });
    const response = NextResponse.redirect(new URL(target, request.url), 307);
    response.headers.set("Cache-Control", "public, max-age=3600");
    return response;
  }
  const pathname = request.nextUrl.pathname;
  // Canonical page URLs always serve HTML. Markdown has dedicated public URLs
  // and MCP tools, so an intermediary cannot reuse HTML as a Markdown variant
  // when Next.js replaces proxy Vary headers on prerendered pages.
  if (/^\/blogs\/[^/.]+$/.test(pathname) && !publishedBlogs.has(pathname)) {
    return NextResponse.rewrite(new URL("/_not-found",request.url), { status: 404 });
  }
  const response = NextResponse.next();
  return response;
}

export const config = {
  matcher: ["/_next/image", "/((?!api|admin|internal|_next|agent-markdown|mcp|\\.well-known|.*\\.[^/]+$).*)"],
};
