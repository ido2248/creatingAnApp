import type { NextRequest } from "next/server";
import { getCardImage, isValidImageId, type ImageSize } from "@/lib/imageStore";

export async function GET(request: NextRequest, ctx: RouteContext<"/api/card-image/[id]">) {
  const { id } = await ctx.params;
  const size: ImageSize = request.nextUrl.searchParams.get("size") === "small" ? "small" : "full";

  if (!isValidImageId(id)) {
    return new Response("Invalid image id", { status: 400 });
  }

  try {
    const image = await getCardImage(id, size);
    return new Response(new Uint8Array(image), {
      headers: {
        "Content-Type": "image/jpeg",
        // Card art never changes, so browsers can keep it for a year.
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Image unavailable", { status: 502 });
  }
}
