import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

async function likeCount(postId: string) {
  return prisma.networkLike.count({ where: { postId } });
}

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const post = await prisma.networkPost.findUnique({ where: { id }, select: { id: true } });
  if (!post) return NextResponse.json({ error: "not_found" }, { status: 404 });

  await prisma.networkLike.upsert({
    where: { postId_userId: { postId: id, userId } },
    create: { postId: id, userId },
    update: {},
  });
  return NextResponse.json({ liked: true, likeCount: await likeCount(id) });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  await prisma.networkLike.deleteMany({ where: { postId: id, userId } });
  return NextResponse.json({ liked: false, likeCount: await likeCount(id) });
}
