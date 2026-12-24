/**
 * Add, refresh or remove the invented example accounts in the Network.
 *
 *   npm run network:examples                 add them, or refresh their dates
 *   npm run network:examples -- --remove     take all of them out again
 *
 * Runs against a local database only, unless --allow-remote is given.
 * Running it twice never creates duplicates and never touches real accounts.
 * Removing the examples also removes what real members wrote or liked under
 * example posts; --remove prints how many replies that affects.
 */
import { PrismaClient } from "@prisma/client";
import { EXAMPLE_ACCOUNTS, EXAMPLE_FOLLOWS, EXAMPLE_POSTS } from "../src/data/network-examples";
import { EXAMPLE_ID_PREFIX } from "../src/lib/network-shared";

const prisma = new PrismaClient();
const id = (slug: string) => `${EXAMPLE_ID_PREFIX}${slug}`;
const hoursAgo = (h: number) => new Date(Date.now() - h * 60 * 60_000);

function assertAllowedDatabase() {
  const host = new URL(process.env.DATABASE_URL ?? "").hostname;
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(host);
  if (!local && !process.argv.includes("--allow-remote")) {
    throw new Error(`"${host}" is not a local database. Add --allow-remote if you really mean to change it.`);
  }
}

async function remove() {
  const realReplies = await prisma.networkReply.count({
    where: { postId: { startsWith: EXAMPLE_ID_PREFIX }, NOT: { authorId: { startsWith: EXAMPLE_ID_PREFIX } } },
  });
  // Posts, replies, likes and follows go with the account.
  const { count } = await prisma.user.deleteMany({ where: { id: { startsWith: EXAMPLE_ID_PREFIX } } });
  console.log(`Removed ${count} example accounts and everything they posted.`);
  if (realReplies) console.log(`${realReplies} replies by real members under example posts went with them.`);
}

async function add() {
  const refs = { userId: { startsWith: EXAMPLE_ID_PREFIX } };
  await prisma.$transaction(
    async (tx) => {
      for (const { id: accountId, ...profile } of EXAMPLE_ACCOUNTS) {
        const data = { ...profile, onboardedAt: hoursAgo(24 * 30) };
        await tx.user.upsert({
          where: { id: accountId },
          // "!" is not a password hash, so nobody can sign in to these accounts.
          create: { id: accountId, email: `${accountId}@example.invalid`, passwordHash: "!", ...data },
          update: data,
        });
      }

      const replyIds: string[] = [];
      for (const p of EXAMPLE_POSTS) {
        const data = {
          authorId: id(p.by),
          kind: p.kind,
          industry: p.industry,
          title: p.title,
          body: p.body,
          price: p.price ?? null,
          quantity: p.quantity ?? null,
          location: p.location ?? null,
          createdAt: hoursAgo(p.hoursAgo),
        };
        await tx.networkPost.upsert({ where: { id: p.id }, create: { id: p.id, ...data }, update: data });
        for (const [i, r] of p.replies.entries()) {
          const replyId = `${p.id}-reply-${i + 1}`;
          replyIds.push(replyId);
          const reply = { postId: p.id, authorId: id(r.by), body: r.body, createdAt: hoursAgo(r.hoursAgo) };
          await tx.networkReply.upsert({ where: { id: replyId }, create: { id: replyId, ...reply }, update: reply });
        }
      }

      // Drop example content that is no longer in the list.
      await tx.networkPost.deleteMany({
        where: { id: { startsWith: EXAMPLE_ID_PREFIX, notIn: EXAMPLE_POSTS.map((p) => p.id) } },
      });
      await tx.networkReply.deleteMany({ where: { id: { startsWith: EXAMPLE_ID_PREFIX, notIn: replyIds } } });
      await tx.user.deleteMany({
        where: { id: { startsWith: EXAMPLE_ID_PREFIX, notIn: EXAMPLE_ACCOUNTS.map((a) => a.id) } },
      });

      await tx.networkLike.deleteMany({ where: refs });
      await tx.networkLike.createMany({
        data: EXAMPLE_POSTS.flatMap((p) => p.likedBy.map((slug) => ({ postId: p.id, userId: id(slug) }))),
      });
      await tx.networkFollow.deleteMany({ where: { followerId: refs.userId } });
      await tx.networkFollow.createMany({
        data: Object.entries(EXAMPLE_FOLLOWS).flatMap(([from, to]) =>
          to.map((slug) => ({ followerId: id(from), followingId: id(slug) })),
        ),
      });
    },
    { timeout: 60_000 },
  );
  console.log(`Network examples ready: ${EXAMPLE_ACCOUNTS.length} accounts, ${EXAMPLE_POSTS.length} posts.`);
}

async function main() {
  assertAllowedDatabase();
  await (process.argv.includes("--remove") ? remove() : add());
}

main()
  .catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
