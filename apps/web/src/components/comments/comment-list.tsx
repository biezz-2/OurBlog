"use client";

import { CommentWithAuthor, CommentItem } from "./comment-item";

interface CommentListProps {
  comments: CommentWithAuthor[];
  postId: string;
}

export function CommentList({ comments, postId }: CommentListProps) {
  // We assume 'comments' passed here are the children of the current level
  
  if (comments.length === 0) return null;

  return (
    <div className="flex flex-col gap-y-6">
      {comments.map((comment) => (
        <div key={comment.id} className="flex flex-col gap-y-4">
             <CommentItem comment={comment} postId={postId} />
             {/* Recursive rendering for replies */}
             {comment.replies && comment.replies.length > 0 && (
                <div className="pl-12">
                   <CommentList comments={comment.replies} postId={postId} />
                </div>
             )}
        </div>
      ))}
    </div>
  );
}
