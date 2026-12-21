import type { NextRequest } from "next/server";
import { getCard } from "@/lib/ygo";

export async function GET(request: NextRequest) {
  const name = request.nextUrl.searchParams.get("name")?.trim() ?? "";
  if (!name) return Response.json({ error: "Missing name" }, { status: 400 });

  try {
    const card = await getCard(name);
    if (!card) return Response.json({ error: "Card not found" }, { status: 404 });
    return Response.json({ card });
  } catch {
    return Response.json({ error: "Card database unavailable" }, { status: 502 });
  }
}
