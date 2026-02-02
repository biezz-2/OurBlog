"use client";

import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { track } from "@vercel/analytics/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input"; // Assuming Input exists or standard shadcn
import { toast } from "sonner";

const newsletterSchema = z.object({
  email: z.string().email("Please enter a valid email"),
});

export function NewsletterForm() {
    // const { toast } = useToast();
    
    const form = useForm<z.infer<typeof newsletterSchema>>({
        resolver: zodResolver(newsletterSchema),
        defaultValues: { email: "" }
    });

    const mutation = useMutation({
        mutationFn: async (values: z.infer<typeof newsletterSchema>) => {
            const res = await fetch("/api/newsletter/subscribe", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(values)
            });
            if (!res.ok) throw new Error("Failed to subscribe");
            return res.json();
        },
        onSuccess: () => {
            form.reset();
            track("Newsletter Subscribed");
            toast.success("Subscribed!", {
                description: "You have been added to the newsletter.",
            });
            // Analytics handling would go here
        },
        onError: () => {
            toast.error("Error", {
                description: "Something went wrong. Please try again.",
            });
        }
    });

    return (
        <form onSubmit={form.handleSubmit((v) => mutation.mutate(v))} className="flex gap-2 max-w-sm w-full">
            <Input 
                {...form.register("email")}
                placeholder="Enter your email" 
                type="email" 
                disabled={mutation.isPending}
            />
            <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? "Joining..." : "Subscribe"}
            </Button>
            {form.formState.errors.email && (
                <span className="text-red-500 text-xs absolute mt-12">{form.formState.errors.email.message}</span>
            )}
        </form>
    );
}
