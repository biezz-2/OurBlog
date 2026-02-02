"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQueryClient } from "@tanstack/react-query";

// Schema
const commentSchema = z.object({
  content: z.string().min(1, "Comment cannot be empty").max(1000, "Comment too long"),
});

interface CommentFormProps {
  postId: string;
  parentId?: string;
  onSuccess?: () => void;
  placeholder?: string;
  autoFocus?: boolean;
}

export function CommentForm({ postId, parentId, onSuccess, placeholder, autoFocus }: CommentFormProps) {
  const queryClient = useQueryClient();
  const router = useRouter();
  
  const form = useForm<z.infer<typeof commentSchema>>({
    resolver: zodResolver(commentSchema),
    defaultValues: {
      content: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (values: z.infer<typeof commentSchema>) => {
        const res = await fetch("/api/comments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
             content: values.content,
             postId,
             parentId
          }),
        });
        if (!res.ok) throw new Error("Failed to post comment");
        return res.json();
    },
    onSuccess: () => {
        form.reset();
        // invalidating queries will trigger re-fetch of the list
        queryClient.invalidateQueries({ queryKey: ['comments', postId] });
        router.refresh(); 
        if (onSuccess) onSuccess();
    },
    onError: (error) => {
        console.error(error);
    }
  });

  const onSubmit = (values: z.infer<typeof commentSchema>) => {
      mutation.mutate(values);
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="gap-4 flex flex-col mt-4">
      <Textarea
        {...form.register("content")}
        placeholder={placeholder || "Write a comment..."}
        className="min-h-[100px]"
        disabled={mutation.isPending}
        autoFocus={autoFocus}
      />
      {form.formState.errors.content && (
        <p className="text-sm text-red-500">{form.formState.errors.content.message}</p>
      )}
      <div className="flex justify-end">
        <Button disabled={mutation.isPending} type="submit">
          {mutation.isPending ? "Posting..." : "Post Comment"}
        </Button>
      </div>
    </form>
  );
}
