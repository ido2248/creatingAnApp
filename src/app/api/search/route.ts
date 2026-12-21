import type { NextRequest } from "next/server";
import { searchCards } from "@/lib/ygo";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) return Response.json({ results: [] });

  try {
    const results = await searchCards(q);
    return Response.json({ results });
  } catch {
    return Response.json({ error: "Card database unavailable" }, { status: 502 });
  }
}
