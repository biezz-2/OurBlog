import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { laravelClient, getLaravelAuthHeaders } from "@/lib/laravel-client";

export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Proxy to Laravel
    try {
      const response = await laravelClient.get(`/notifications`, {
        headers: getLaravelAuthHeaders(userId)
      });
      return NextResponse.json(response.data);
    } catch (apiError: any) {
      console.error("[NOTIFICATIONS_GET_ERROR]", apiError.response?.data || apiError.message);
      return new NextResponse("Failed to fetch notifications", { status: 500 });
    }
  } catch (error) {
    console.error("[NOTIFICATIONS_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
