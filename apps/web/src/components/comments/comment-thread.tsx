"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { CommentForm } from "./comment-form";
import { CommentList } from "./comment-list";
import { CommentWithAuthor } from "./comment-item";

interface CommentThreadProps {
  postId: string;
}

// Helper to build tree from flat list
function buildTree(comments: CommentWithAuthor[]) {
  const map: Record<string, CommentWithAuthor> = {};
  const roots: CommentWithAuthor[] = [];

  // Init map
  comments.forEach(c => {
    map[c.id] = { ...c, replies: [] };
  });

  // Build tree
  comments.forEach(c => {
    if (c.parentId && map[c.parentId]) {
      map[c.parentId].replies?.push(map[c.id]);
    } else {
      roots.push(map[c.id]);
    }
  });

  return roots;
}

export function CommentThread({ postId }: CommentThreadProps) {
  const { data: rawComments, isLoading } = useQuery({
    queryKey: ['comments', postId],
    queryFn: async () => {
      const res = await fetch(`/api/comments?postId=${postId}`);
      if (!res.ok) throw new Error("Failed to load comments");
      return res.json() as Promise<CommentWithAuthor[]>;
    }
  });

  const commentsTree = useMemo(() => {
    if (!rawComments) return [];
    return buildTree(rawComments);
  }, [rawComments]);

  if (isLoading) return <div>Loading comments...</div>;

  return (
    <div className="w-full max-w-2xl mx-auto py-10">
      <h3 className="text-2xl font-bold mb-6">Comments</h3>
      <CommentForm postId={postId} />
      
      <div className="mt-10">
         <CommentList comments={commentsTree} postId={postId} />
      </div>
    </div>
  );
}
