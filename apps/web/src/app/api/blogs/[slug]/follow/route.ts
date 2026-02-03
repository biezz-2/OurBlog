import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { laravelClient, getLaravelAuthHeaders } from "@/lib/laravel-client";

export async function POST(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { userId, orgId } = await auth();
    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { slug } = params;

    // Proxy to Laravel
    try {
      const response = await laravelClient.post(`/blogs/${slug}/follow`, {
          orgId: orgId // Ensure we pass the orgId for scoping if needed
      }, {
        headers: getLaravelAuthHeaders(userId)
      });
      return NextResponse.json(response.data);
    } catch (apiError: any) {
      console.error("[FOLLOW_BLOG_ERROR]", apiError.response?.data || apiError.message);
      return new NextResponse("Failed to follow blog", { status: 500 });
    }
  } catch (error) {
    console.error("[FOLLOW_BLOG]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
