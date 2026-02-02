import { NextRequest, NextResponse } from "next/server";
import { db } from "@repo/db";

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get('token');

  if (!token) {
    return new NextResponse("Missing token", { status: 400 });
  }

  try {
     const subscriber = await db.subscriber.findFirst({
        where: { token }
     });

     if (!subscriber) {
        return new NextResponse("Invalid token", { status: 404 });
     }

     await db.subscriber.update({
        where: { id: subscriber.id },
        data: { status: 'UNSUBSCRIBED' }
     });

     return NextResponse.json({ message: "Unsubscribed successfully" });
  } catch (error) {
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
