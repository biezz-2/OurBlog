"use client";

import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { CommentForm } from "./comment-form";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

// Type definition (Mirrors Prisma + Author include)
export interface CommentWithAuthor {
  id: string;
  content: string;
  createdAt: Date | string;
  parentId: string | null;
  author: {
    id: string;
    name: string | null;
    avatarUrl: string | null;
  };
  replies?: CommentWithAuthor[]; // For recursive structure
}

interface CommentItemProps {
  comment: CommentWithAuthor;
  postId: string;
}

export function CommentItem({ comment, postId }: CommentItemProps) {
  const [isReplying, setIsReplying] = useState(false);

  return (
    <div className="flex gap-x-4 w-full">
      <Avatar>
         <AvatarImage src={comment.author.avatarUrl || ""} />
         <AvatarFallback>{comment.author.name?.[0] || "?"}</AvatarFallback>
      </Avatar>
      
      <div className="flex flex-col w-full gap-y-2">
        <div className="flex items-center gap-x-2">
          <span className="font-semibold text-sm">{comment.author.name || "Anonymous"}</span>
          <span className="text-xs text-muted-foreground">
            {formatDistanceToNow(new Date(comment.createdAt))} ago
          </span>
        </div>
        
        <p className="text-sm">{comment.content}</p>
        
        <div className="flex items-center gap-x-2">
           <Button 
             variant="ghost" 
             size="sm" 
             className="h-auto p-0 text-muted-foreground"
             onClick={() => setIsReplying(!isReplying)}
           >
             Reply
           </Button>
        </div>

        {isReplying && (
          <div className="pl-4 border-l-2 mt-2">
             <CommentForm 
               postId={postId} 
               parentId={comment.id} 
               autoFocus 
               onSuccess={() => setIsReplying(false)}
             />
          </div>
        )}
      </div>
    </div>
  );
}
