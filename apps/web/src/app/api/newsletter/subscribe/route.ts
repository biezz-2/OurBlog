import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { Resend } from "resend";
import { db } from "@repo/db";
import { currentUser } from "@clerk/nextjs/server";

export const dynamic = 'force-dynamic';

const resend = new Resend(process.env.RESEND_API_KEY);

const subscribeSchema = z.object({
  email: z.string().email(),
  orgId: z.string().optional(), // Optional if public newsletter, required if multi-tenant specific
});

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const body = subscribeSchema.parse(json);
    
    // In this SaaS, we might assume newsletters are per-organization.
    // If orgId is not probided, we might default to a platform-wide list or error.
    // For now, let's assume it's passed or derived from context if auth'd.
    
    // Check for existing subscriber
    const existing = await db.subscriber.findFirst({
      where: {
        email: body.email,
        orgId: body.orgId 
      }
    });

    if (existing) {
        if (existing.status === 'UNSUBSCRIBED') {
            await db.subscriber.update({
                where: { id: existing.id },
                data: { status: 'SUBSCRIBED' }
            });
            // Re-send welcome? Maybe not.
            return NextResponse.json({ message: "Resubscribed successfully" });
        }
        return NextResponse.json({ message: "Already subscribed" });
    }

    // Create Subscriber
    const subscriber = await db.subscriber.create({
       data: {
          email: body.email,
          orgId: body.orgId!, // Forcing requirement for now based on Schema
          status: 'SUBSCRIBED'
       }
    });

    // Send Welcome Email
    if (process.env.RESEND_API_KEY) {
        await resend.emails.send({
            from: 'Newsletter <onboarding@resend.dev>',
            to: body.email,
            subject: 'Welcome to the Newsletter!',
            html: '<p>Thanks for subscribing! Stay tuned for updates.</p>'
        });
    }

    return NextResponse.json(subscriber);

  } catch (error) {
    console.error(error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
