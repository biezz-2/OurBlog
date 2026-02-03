"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Heart, Bookmark, UserPlus, Share2 } from "lucide-react";
import { toast } from "sonner";

interface SocialButtonsProps {
  postId: string;
  initialLikes?: number;
  initialIsLiked?: boolean;
  initialIsBookmarked?: boolean;
  authorId?: string | number;
  isFollowingAuthor?: boolean;
  slug?: string;
}

export function SocialButtons({
  postId,
  initialLikes = 0,
  initialIsLiked = false,
  initialIsBookmarked = false,
  authorId,
  isFollowingAuthor = false,
  slug
}: SocialButtonsProps) {
  const [likes, setLikes] = useState(initialLikes);
  const [isLiked, setIsLiked] = useState(initialIsLiked);
  const [isBookmarked, setIsBookmarked] = useState(initialIsBookmarked);
  const [isFollowing, setIsFollowing] = useState(isFollowingAuthor);
  const [loading, setLoading] = useState<string | null>(null);

  const handleLike = async () => {
    if (loading) return;
    setLoading("like");
    
    const prevLiked = isLiked;
    const prevCount = likes;
    
    // Optimistic
    setIsLiked(!prevLiked);
    setLikes(prev => !prevLiked ? prev + 1 : Math.max(0, prev - 1));

    try {
      const res = await fetch(`/api/posts/${postId}/like`, { method: "POST" });
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (data.likes_count !== undefined) setLikes(data.likes_count);
    } catch (err) {
      setIsLiked(prevLiked);
      setLikes(prevCount);
      toast.error("Failed to update like");
    } finally {
      setLoading(null);
    }
  };

  const handleBookmark = async () => {
    if (loading) return;
    setLoading("bookmark");
    
    const prevBookmarked = isBookmarked;
    setIsBookmarked(!prevBookmarked);

    try {
      const res = await fetch(`/api/posts/${postId}/bookmark`, { 
        method: "POST",
        body: JSON.stringify({ folder: "Default" })
      });
      if (!res.ok) throw new Error();
      toast.success(prevBookmarked ? "Removed from bookmarks" : "Added to bookmarks");
    } catch (err) {
      setIsBookmarked(prevBookmarked);
      toast.error("Failed to update bookmark");
    } finally {
      setLoading(null);
    }
  };

  const handleFollow = async () => {
    if (!authorId || loading) return;
    setLoading("follow");
    
    const prevFollowing = isFollowing;
    setIsFollowing(!prevFollowing);

    try {
      const res = await fetch(`/api/authors/${authorId}/follow`, { method: "POST" });
      if (!res.ok) throw new Error();
      toast.success(prevFollowing ? "Unfollowed author" : "Following author");
    } catch (err) {
      setIsFollowing(prevFollowing);
      toast.error("Failed to update follow");
    } finally {
      setLoading(null);
    }
  };

  const handleShare = () => {
    if (typeof window === "undefined") return;
    navigator.clipboard.writeText(window.location.href);
    toast.success("Link copied to clipboard");
  };

  return (
    <div className="flex items-center gap-x-1 sm:gap-x-2">
      <Button
        variant="ghost"
        size="sm"
        onClick={handleLike}
        className={`gap-x-2 h-9 px-3 ${isLiked ? 'text-rose-500 hover:text-rose-600' : 'text-muted-foreground'}`}
      >
        <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
        <span className="text-xs font-medium">{likes}</span>
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={handleBookmark}
        className={`h-9 px-3 ${isBookmarked ? 'text-blue-500 hover:text-blue-600' : 'text-muted-foreground'}`}
      >
        <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
      </Button>

      {authorId && (
        <Button
          variant="ghost"
          size="sm"
          onClick={handleFollow}
          className={`gap-x-2 h-9 px-3 ${isFollowing ? 'text-primary' : 'text-muted-foreground'}`}
        >
          <UserPlus className={`w-4 h-4 ${isFollowing ? 'fill-current' : ''}`} />
          <span className="hidden sm:inline text-xs font-medium">{isFollowing ? 'Following' : 'Follow'}</span>
        </Button>
      )}

      <Button
        variant="ghost"
        size="sm"
        onClick={handleShare}
        className="text-muted-foreground h-9 px-3"
      >
        <Share2 className="w-4 h-4" />
      </Button>
    </div>
  );
}
