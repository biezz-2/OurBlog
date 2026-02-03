import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { laravelClient, getLaravelAuthHeaders } from "@/lib/laravel-client";

export async function POST(
  req: NextRequest,
  { params }: { params: { authorId: string } }
) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { authorId } = params;

    // Proxy to Laravel
    try {
      const response = await laravelClient.post(`/authors/${authorId}/follow`, {}, {
        headers: getLaravelAuthHeaders(userId)
      });
      return NextResponse.json(response.data);
    } catch (apiError: unknown) {
      const error = apiError as any;
      console.error("[FOLLOW_AUTHOR_ERROR]", error.response?.data || error.message);
      return new NextResponse("Failed to follow author", { status: 500 });
    }
  } catch (error) {
    console.error("[FOLLOW_AUTHOR]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
