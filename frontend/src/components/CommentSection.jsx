import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { addCommentApi, getCommentsApi } from "../api/comment.api";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import { timeAgo } from "../utils/format";

export const CommentSection = ({ videoId }) => {
  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");
  const { user } = useAuth();
  const { socket } = useSocket();

  useEffect(() => {
    getCommentsApi(videoId).then(setComments).catch(() => {});
  }, [videoId]);

  useEffect(() => {
    if (!socket) return;
    socket.emit("join-video", videoId);
    const onNewComment = (c) => setComments((prev) => [c, ...prev]);
    socket.on("new-comment", onNewComment);
    return () => {
      socket.emit("leave-video", videoId);
      socket.off("new-comment", onNewComment);
    };
  }, [socket, videoId]);

  const submit = async (e) => {
    e.preventDefault();
    if (!user) return toast.error("Sign in to comment");
    if (!text.trim()) return;
    try {
      await addCommentApi(videoId, text.trim());
      setText("");
    } catch {
      toast.error("Couldn't post comment");
    }
  };

  return (
    <div className="mt-6">
      <h3 className="mb-4 font-display text-lg font-medium">{comments.length} Comments</h3>
      <form onSubmit={submit} className="mb-6 flex gap-3">
        <img src={user?.avatar || "https://api.dicebear.com/9.x/identicon/svg?seed=guest"} className="h-9 w-9 rounded-full" alt="" />
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a comment..."
          className="flex-1 border-b border-line bg-transparent pb-2 text-sm outline-none focus:border-signal"
        />
        <button type="submit" className="rounded-full bg-signal px-4 py-1.5 text-sm font-medium">
          Post
        </button>
      </form>
      <div className="space-y-4">
        {comments.map((c) => (
          <div key={c._id} className="flex gap-3">
            <img src={c.owner.avatar} className="h-9 w-9 rounded-full object-cover" alt="" />
            <div>
              <p className="text-sm">
                <span className="font-medium">{c.owner.username}</span>{" "}
                <span className="text-xs text-mist">{timeAgo(c.createdAt)}</span>
              </p>
              <p className="text-sm text-mist">{c.content}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
