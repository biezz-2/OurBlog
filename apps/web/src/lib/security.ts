import { db } from "@repo/db";

// Simple keyword blacklist
const SPAM_KEYWORDS = [
  "crypto", "bitcoin", "casino", "viagra", "buy now", "click here"
];

export function detectSpam(content: string): boolean {
  const lower = content.toLowerCase();
  return SPAM_KEYWORDS.some(keyword => lower.includes(keyword));
}

export async function checkRateLimit(userId: string): Promise<boolean> {
  // Allow max 5 comments per minute
  const oneMinuteAgo = new Date(Date.now() - 60 * 1000);
  
  const count = await db.comment.count({
    where: {
      authorId: userId,
      createdAt: {
        gte: oneMinuteAgo
      }
    }
  });

  return count < 5;
}
