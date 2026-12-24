import { NextResponse } from "next/server";

const ALLOWED_HOSTS = new Set(["dragonball-api.com", "www.dragonball-api.com"]);

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const urlStr = searchParams.get("url");

  if (!urlStr) {
    return NextResponse.json({ error: "Missing url param" }, { status: 400 });
  }

  try {
    const parsed = new URL(urlStr);
    if (!ALLOWED_HOSTS.has(parsed.hostname)) {
      return NextResponse.json({ error: "Host not allowed" }, { status: 403 });
    }

    const res = await fetch(parsed.toString(), {
      headers: { Accept: "image/*" },
      next: { revalidate: 86400 },
    });

    if (!res.ok) {
      return NextResponse.json({ error: "Upstream image error" }, { status: res.status });
    }

    const contentType = res.headers.get("content-type") || "image/webp";
    const buffer = await res.arrayBuffer();

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=86400, s-maxage=86400",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch {
    return NextResponse.json({ error: "Failed to proxy image" }, { status: 500 });
  }
}
