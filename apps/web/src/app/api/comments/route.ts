import { NextRequest, NextResponse } from "next/server";
import { db } from "@repo/db";
import { currentUser } from "@clerk/nextjs/server";
import { z } from "zod";
import { detectSpam, checkRateLimit } from "@/lib/security";

export const dynamic = 'force-dynamic';

// Validator for creating a comment
const createCommentSchema = z.object({
  content: z.string().min(1).max(1000),
  postId: z.string().min(1),
  parentId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const user = await currentUser();
    if (!user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }



// ... inside POST ...

    const json = await req.json();
    const body = createCommentSchema.parse(json);

    // 1. Rate Limiting
    const params = await checkRateLimit(user.id);
    if (!params) {
      return new NextResponse("Too Many Requests", { status: 429 });
    }

    // 2. Spam Detection
    const isSpam = detectSpam(body.content);

    // Create the comment
    const comment = await db.comment.create({
      data: {
        content: body.content,
        postId: body.postId,
        parentId: body.parentId,
        authorId: user.id,
        isSpam: isSpam
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
          }
        }
      }
    });

    return NextResponse.json(comment);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return new NextResponse("Invalid Payload", { status: 400 });
    }
    console.error("[COMMENTS_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const postId = searchParams.get("postId");

    if (!postId) {
      return new NextResponse("Missing postId", { status: 400 });
    }

    // Fetch flat list of comments
    // We will build the tree on the client side usually, OR here.
    // For simplicity and standard patterns, returning flat list with parentId is often easier for virtualization,
    // but user requested "nested replies".
    // A flat list with `parentId` IS a tree structure serialized.
    // We sort by createdAt ASC generally for threads.

    const comments = await db.comment.findMany({
      where: {
        postId: postId,
        isSpam: false, // Filter spam
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
          }
        }
      },
      orderBy: {
        createdAt: "asc"
      }
    });

    return NextResponse.json(comments);

  } catch (error) {
    console.error("[COMMENTS_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
