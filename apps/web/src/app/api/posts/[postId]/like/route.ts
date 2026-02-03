import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { laravelClient, getLaravelAuthHeaders } from "@/lib/laravel-client";

export async function POST(
  req: NextRequest,
  { params }: { params: { postId: string } }
) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { postId } = params;

    // Proxy to Laravel
    try {
      const response = await laravelClient.post(`/posts/${postId}/like`, {}, {
        headers: getLaravelAuthHeaders(userId)
      });
      return NextResponse.json(response.data);
    } catch (apiError: unknown) {
      const error = apiError as any;
      console.error("[LIKE_POST_ERROR]", error.response?.data || error.message);
      return new NextResponse("Failed to like post", { status: 500 });
    }
  } catch (error) {
    console.error("[LIKE_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
