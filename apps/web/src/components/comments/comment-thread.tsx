"use client";

import { useQuery } from "@tanstack/react-query";
import { CommentList } from "./comment-list";
import { CommentForm } from "./comment-form";
import { CommentWithAuthor } from "./comment-item";
import { Loader2 } from "lucide-react";

interface CommentThreadProps {
  postId: string;
}

export function CommentThread({ postId }: CommentThreadProps) {
  const { data: comments, isLoading, error } = useQuery<CommentWithAuthor[]>({
    queryKey: ["comments", postId],
    queryFn: async () => {
      const res = await fetch(`/api/comments?postId=${postId}`);
      if (!res.ok) throw new Error("Failed to fetch comments");
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center p-8 text-red-500">
        Error loading comments. Please try again.
      </div>
    );
  }

  return (
    <div className="space-y-8 mt-10 border-t pt-10">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold">Comments ({comments?.length || 0})</h3>
      </div>

      <CommentForm postId={postId} />

      <div className="mt-8">
        <CommentList comments={comments || []} postId={postId} />
      </div>
    </div>
  );
}
