import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { listNetworkPosts, parseNetworkFilter, validateNetworkPost } from "@/lib/network";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(request.url);
  const viewer = await prisma.user.findUnique({ where: { id: userId }, select: { industry: true } });
  const result = await listNetworkPosts(userId, {
    filter: parseNetworkFilter(url.searchParams.get("f")),
    q: url.searchParams.get("q") ?? undefined,
    limit: Number(url.searchParams.get("limit")) || undefined,
    viewerIndustry: viewer?.industry ?? null,
  });
  return NextResponse.json(result);
}

export async function POST(request: Request) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const limit = rateLimit(`network-post:${userId}`, 10, 60 * 60_000);
  if (!limit.ok) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  const raw = await request.json().catch(() => null);
  if (!raw || typeof raw !== "object") return NextResponse.json({ error: "invalid_body" }, { status: 400 });

  const parsed = validateNetworkPost(raw as Record<string, unknown>);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const post = await prisma.networkPost.create({
    data: { ...parsed.value, authorId: userId },
    select: { id: true },
  });
  return NextResponse.json({ id: post.id }, { status: 201 });
}
