import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { validateNetworkReply } from "@/lib/network";
import { notify } from "@/lib/notifications";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const limit = rateLimit(`network-reply:${userId}`, 30, 60 * 60_000);
  if (!limit.ok) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  const { id } = await params;
  const raw = await request.json().catch(() => null);
  const parsed = validateNetworkReply((raw as { body?: unknown } | null)?.body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const post = await prisma.networkPost.findUnique({ where: { id }, select: { authorId: true, title: true } });
  if (!post) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const reply = await prisma.networkReply.create({
    data: { postId: id, authorId: userId, body: parsed.value },
    select: { id: true },
  });

  if (post.authorId !== userId) {
    const me = await prisma.user.findUnique({ where: { id: userId }, select: { name: true, company: true } });
    await notify({
      userId: post.authorId,
      type: "network",
      title: `${me?.company || me?.name || "Someone"} replied to your post`,
      body: post.title,
      link: `/network/${id}`,
    });
  }
  return NextResponse.json({ id: reply.id }, { status: 201 });
}
