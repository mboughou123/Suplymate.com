import { prisma } from "@/lib/prisma";
import {
  EXAMPLE_ID_PREFIX,
  NETWORK_LIMITS,
  NETWORK_POST_KINDS,
  isIndustryId,
  type NetworkFilter,
  type NetworkPostKind,
} from "@/lib/network-shared";

export * from "@/lib/network-shared";

const FILTER_KIND: Partial<Record<NetworkFilter, NetworkPostKind>> = {
  offers: "offer",
  requests: "request",
  discussions: "discussion",
  updates: "update",
};

const authorSelect = {
  id: true,
  name: true,
  company: true,
  image: true,
  role: true,
  jobTitle: true,
  industry: true,
  location: true,
} as const;

export type NetworkAuthor = {
  id: string;
  name: string;
  company: string | null;
  image: string | null;
  role: string;
  jobTitle: string | null;
  industry: string | null;
  location: string | null;
};

export type NetworkPostView = {
  id: string;
  kind: NetworkPostKind;
  industry: string | null;
  title: string;
  body: string;
  price: string | null;
  quantity: string | null;
  location: string | null;
  createdAt: string;
  author: NetworkAuthor;
  likeCount: number;
  replyCount: number;
  likedByViewer: boolean;
  viewerFollowsAuthor: boolean;
};

export type NetworkFeedQuery = {
  filter: NetworkFilter;
  q?: string;
  limit?: number;
  viewerIndustry?: string | null;
};

/** Prisma `where` for a feed request. `industries` falls back to everything when the viewer has no industry. */
export function networkFeedWhere(query: NetworkFeedQuery) {
  const kind = FILTER_KIND[query.filter];
  const q = query.q?.trim().slice(0, 100);
  return {
    ...(kind ? { kind } : {}),
    ...(query.filter === "industries" && isIndustryId(query.viewerIndustry) ? { industry: query.viewerIndustry } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" as const } },
            { body: { contains: q, mode: "insensitive" as const } },
            { author: { company: { contains: q, mode: "insensitive" as const } } },
            { author: { name: { contains: q, mode: "insensitive" as const } } },
          ],
        }
      : {}),
  };
}

export function clampPageSize(value: unknown): number {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return NETWORK_LIMITS.pageSize;
  return Math.min(Math.floor(n), NETWORK_LIMITS.maxPageSize);
}

export async function listNetworkPosts(
  viewerId: string,
  query: NetworkFeedQuery,
): Promise<{ posts: NetworkPostView[]; hasMore: boolean }> {
  const limit = clampPageSize(query.limit);
  const rows = await prisma.networkPost.findMany({
    where: networkFeedWhere(query),
    orderBy: { createdAt: "desc" },
    take: limit + 1,
    include: {
      author: { select: authorSelect },
      _count: { select: { likes: true, replies: true } },
      likes: { where: { userId: viewerId }, select: { userId: true } },
    },
  });
  const page = rows.slice(0, limit);
  const authorIds = [...new Set(page.map((p) => p.authorId))];
  const follows = authorIds.length
    ? await prisma.networkFollow.findMany({
        where: { followerId: viewerId, followingId: { in: authorIds } },
        select: { followingId: true },
      })
    : [];
  const followed = new Set(follows.map((f) => f.followingId));
  return { posts: page.map((p) => toPostView(p, followed)), hasMore: rows.length > limit };
}

export async function getNetworkPost(viewerId: string, postId: string) {
  const post = await prisma.networkPost.findUnique({
    where: { id: postId },
    include: {
      author: { select: authorSelect },
      _count: { select: { likes: true, replies: true } },
      likes: { where: { userId: viewerId }, select: { userId: true } },
      replies: { orderBy: { createdAt: "asc" }, take: 200, include: { author: { select: authorSelect } } },
    },
  });
  if (!post) return null;
  const follow = await prisma.networkFollow.findUnique({
    where: { followerId_followingId: { followerId: viewerId, followingId: post.authorId } },
  });
  return {
    post: toPostView(post, new Set(follow ? [post.authorId] : [])),
    replies: post.replies.map((r) => ({
      id: r.id,
      body: r.body,
      createdAt: r.createdAt.toISOString(),
      author: r.author as NetworkAuthor,
    })),
  };
}

type PostRow = {
  id: string;
  kind: string;
  industry: string | null;
  title: string;
  body: string;
  price: string | null;
  quantity: string | null;
  location: string | null;
  createdAt: Date;
  authorId: string;
  author: NetworkAuthor;
  _count: { likes: number; replies: number };
  likes: { userId: string }[];
};

function toPostView(p: PostRow, followed: Set<string>): NetworkPostView {
  return {
    id: p.id,
    kind: p.kind as NetworkPostKind,
    industry: p.industry,
    title: p.title,
    body: p.body,
    price: p.price,
    quantity: p.quantity,
    location: p.location,
    createdAt: p.createdAt.toISOString(),
    author: p.author,
    likeCount: p._count.likes,
    replyCount: p._count.replies,
    likedByViewer: p.likes.length > 0,
    viewerFollowsAuthor: followed.has(p.authorId),
  };
}

/** The viewer's own counts plus people to follow and what's new in their industry this week. */
export async function getNetworkSidebar(viewerId: string, viewerIndustry: string | null) {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const industry = isIndustryId(viewerIndustry) ? viewerIndustry : null;
  const [postCount, followerCount, followingCount, alreadyFollowing, industryCounts] = await Promise.all([
    prisma.networkPost.count({ where: { authorId: viewerId } }),
    prisma.networkFollow.count({ where: { followingId: viewerId } }),
    prisma.networkFollow.count({ where: { followerId: viewerId } }),
    prisma.networkFollow.findMany({ where: { followerId: viewerId }, select: { followingId: true } }),
    industry
      ? prisma.networkPost.groupBy({
          by: ["kind"],
          // Invented activity must not count as market activity.
          where: { industry, createdAt: { gte: weekAgo }, NOT: { authorId: { startsWith: EXAMPLE_ID_PREFIX } } },
          _count: { _all: true },
        })
      : Promise.resolve([]),
  ]);

  const exclude = [viewerId, ...alreadyFollowing.map((f) => f.followingId)];
  // Active posters the viewer doesn't follow yet, same industry first.
  const posters = (examples: boolean) => {
    const isExample = { id: { startsWith: EXAMPLE_ID_PREFIX } };
    return prisma.user.findMany({
      where: { id: { notIn: exclude }, networkPosts: { some: {} }, ...(examples ? { AND: isExample } : { NOT: isExample }) },
      select: authorSelect,
      orderBy: { networkPosts: { _count: "desc" } },
      take: 12,
    });
  };
  const sameIndustryFirst = <T extends { industry: string | null }>(users: T[]) => [
    ...users.filter((u) => industry && u.industry === industry),
    ...users.filter((u) => !industry || u.industry !== industry),
  ];
  // Example accounts only fill the places real members leave open.
  const suggestions = sameIndustryFirst(await posters(false)).slice(0, 4);
  if (suggestions.length < 4) {
    suggestions.push(...sameIndustryFirst(await posters(true)).slice(0, 4 - suggestions.length));
  }

  const thisWeek = Object.fromEntries(NETWORK_POST_KINDS.map((k) => [k, 0])) as Record<NetworkPostKind, number>;
  for (const row of industryCounts) {
    if (NETWORK_POST_KINDS.includes(row.kind as NetworkPostKind)) {
      thisWeek[row.kind as NetworkPostKind] = row._count._all;
    }
  }

  return {
    me: { posts: postCount, followers: followerCount, following: followingCount },
    industry,
    thisWeek,
    suggestions: suggestions as NetworkAuthor[],
  };
}
