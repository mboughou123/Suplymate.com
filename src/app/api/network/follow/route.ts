import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { notify } from "@/lib/notifications";

export const dynamic = "force-dynamic";

async function readTarget(request: Request): Promise<string> {
  const raw = await request.json().catch(() => null);
  return String((raw as { userId?: unknown } | null)?.userId ?? "").trim();
}

export async function POST(request: Request) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const limit = rateLimit(`network-follow:${userId}`, 60, 60 * 60_000);
  if (!limit.ok) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  const target = await readTarget(request);
  if (!target || target === userId) return NextResponse.json({ error: "invalid_user" }, { status: 400 });

  const exists = await prisma.user.findUnique({ where: { id: target }, select: { id: true } });
  if (!exists) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const already = await prisma.networkFollow.findUnique({
    where: { followerId_followingId: { followerId: userId, followingId: target } },
  });
  if (!already) {
    await prisma.networkFollow.create({ data: { followerId: userId, followingId: target } });
    const me = await prisma.user.findUnique({ where: { id: userId }, select: { name: true, company: true } });
    await notify({
      userId: target,
      type: "network",
      title: `${me?.company || me?.name || "Someone"} started following you`,
      link: "/network",
    });
  }
  return NextResponse.json({ following: true });
}

export async function DELETE(request: Request) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const target = await readTarget(request);
  if (!target) return NextResponse.json({ error: "invalid_user" }, { status: 400 });
  await prisma.networkFollow.deleteMany({ where: { followerId: userId, followingId: target } });
  return NextResponse.json({ following: false });
}
