import { NextRequest, NextResponse } from "next/server";
import { currentUser } from "@clerk/nextjs/server";
import { z } from "zod";
import { laravelClient, getLaravelAuthHeaders } from "@/lib/laravel-client";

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

    const json = await req.json();
    const body = createCommentSchema.parse(json);

    // Call Laravel API
    try {
        const response = await laravelClient.post(`/posts/${body.postId}/comments`, {
            content: body.content,
            parent_id: body.parentId,
            // If logged in
            author_id: user.id
        }, {
            headers: getLaravelAuthHeaders(user.id)
        });

        return NextResponse.json(response.data);
    } catch (apiError: any) {
        console.error("[LARAVEL_API_ERROR]", apiError.response?.data || apiError.message);
        return new NextResponse(apiError.response?.data?.message || "Failed to post comment", { 
            status: apiError.response?.status || 500 
        });
    }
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

    // Proxy to Laravel
    try {
        const response = await laravelClient.get(`/posts/${postId}/comments`);
        // Laravel returns { data: [...] } if using Resources or just the array
        // My CommentController returns the collection directly for now
        return NextResponse.json(response.data);
    } catch (apiError: any) {
        console.error("[LARAVEL_API_ERROR]", apiError.response?.data || apiError.message);
        return new NextResponse("Failed to fetch comments", { status: 500 });
    }

  } catch (error) {
    console.error("[COMMENTS_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
