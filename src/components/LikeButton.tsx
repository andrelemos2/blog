"use client";

import { useState } from "react";
import { incrementPostLikes } from "@/lib/posts";

interface LikeButtonProps {
  postId: string;
  initialLikes: number;
}

export default function LikeButton({ postId, initialLikes }: LikeButtonProps) {
  const [likes, setLikes] = useState(initialLikes);
  const [isLiking, setIsLiking] = useState(false);
  const [hasLiked, setHasLiked] = useState(false); // Can be used to keep the heart red even if infinite clicks are allowed

  const handleLike = async () => {
    if (isLiking) return;
    
    // Optimistic UI update
    setLikes((prev) => prev + 1);
    setHasLiked(true);
    setIsLiking(true);

    try {
      await incrementPostLikes(postId);
    } catch (error) {
      console.error("Failed to increment likes:", error);
      // Revert optimistic update on failure
      setLikes((prev) => prev - 1);
    } finally {
      setIsLiking(false);
    }
  };

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "var(--space-md)" }}>
      <button
        onClick={handleLike}
        disabled={isLiking}
        style={{
          background: "none",
          border: "none",
          cursor: isLiking ? "default" : "pointer",
          fontSize: "1.5rem",
          padding: "4px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "transform 0.1s ease-in-out",
          transform: isLiking ? "scale(1.1)" : "scale(1)",
        }}
        aria-label="Curtir post"
        title="Curtir post"
      >
        {hasLiked ? "❤️" : "🤍"}
      </button>
      <span style={{ fontSize: "var(--font-size-base)", color: "var(--ink-light)", userSelect: "none" }}>
        {likes} {likes === 1 ? "curtida" : "curtidas"}
      </span>
    </div>
  );
}
