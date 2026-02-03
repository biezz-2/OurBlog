"use client";

import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { CommentForm } from "./comment-form";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart } from "lucide-react";

// Type definition (Mirrors Prisma + Author include)
export interface CommentWithAuthor {
  id: string;
  content: string;
  createdAt: Date | string;
  parentId: string | null;
  status: string;
  authorId: number | null;
  author: {
    id: string | number;
    name: string | null;
    avatarUrl: string | null;
  } | null;
  likesCount?: number;
  isLiked?: boolean;
  replies?: CommentWithAuthor[]; // For recursive structure
}

interface CommentItemProps {
  comment: CommentWithAuthor;
  postId: string;
}

export function CommentItem({ comment, postId }: CommentItemProps) {
  const [isReplying, setIsReplying] = useState(false);
  const [likesCount, setLikesCount] = useState(comment.likesCount || 0);
  const [isLiked, setIsLiked] = useState(comment.isLiked || false);
  const [isLiking, setIsLiking] = useState(false);

  const handleLike = async () => {
    if (isLiking) return;
    setIsLiking(true);
    
    // Optimistic UI
    const newIsLiked = !isLiked;
    setIsLiked(newIsLiked);
    setLikesCount(prev => newIsLiked ? prev + 1 : Math.max(0, prev - 1));

    try {
      const res = await fetch(`/api/comments/${comment.id}/like`, { method: "POST" });
      if (!res.ok) throw new Error("Failed to like");
      const data = await res.json();
      // Update with real count from server if available
      if (data.likes_count !== undefined) setLikesCount(data.likes_count);
    } catch (error) {
       console.error("Like failed:", error);
       // Rollback
       setIsLiked(!newIsLiked);
       setLikesCount(prev => !newIsLiked ? prev + 1 : Math.max(0, prev - 1));
    } finally {
      setIsLiking(false);
    }
  };

  const authorName = comment.author?.name || "Anonymous";
  const avatarUrl = comment.author?.avatarUrl || "";

  return (
    <div className="flex gap-x-4 w-full group">
      <Avatar className="w-8 h-8">
         <AvatarImage src={avatarUrl} />
         <AvatarFallback>{authorName[0] || "?"}</AvatarFallback>
      </Avatar>
      
      <div className="flex flex-col w-full gap-y-1">
        <div className="flex items-center gap-x-2">
          <span className="font-semibold text-xs">{authorName}</span>
          <span className="text-[10px] text-muted-foreground">
            {formatDistanceToNow(new Date(comment.createdAt))} ago
          </span>
        </div>
        
        <p className="text-sm text-foreground/90">{comment.content}</p>
        
        <div className="flex items-center gap-x-4 mt-1">
           <button 
             onClick={handleLike}
             disabled={isLiking}
             className={`flex items-center gap-x-1 text-xs transition ${isLiked ? 'text-rose-500' : 'text-muted-foreground hover:text-foreground'}`}
           >
             <Heart className={`w-3 h-3 ${isLiked ? 'fill-current' : ''}`} />
             <span>{likesCount}</span>
           </button>

           <Button 
             variant="ghost" 
             size="sm" 
             className="h-auto p-0 text-xs text-muted-foreground hover:text-foreground hover:bg-transparent"
             onClick={() => setIsReplying(!isReplying)}
           >
             Reply
           </Button>
        </div>

        {isReplying && (
          <div className="mt-2">
             <CommentForm 
               postId={postId} 
               parentId={comment.id} 
               autoFocus 
               onSuccess={() => setIsReplying(false)}
               placeholder={`Replying to ${authorName}...`}
             />
          </div>
        )}
      </div>
    </div>
  );
}
