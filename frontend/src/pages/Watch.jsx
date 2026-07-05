import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { ThumbsUp, Sparkles, Bell } from "lucide-react";
import { getVideoByIdApi, toggleLikeApi } from "../api/video.api";
import { getVideoSummaryApi } from "../api/ai.api";
import { toggleSubscriptionApi } from "../api/subscription.api";
import { useAuth } from "../context/AuthContext";
import { CommentSection } from "../components/CommentSection";
import { formatViews, timeAgo } from "../utils/format";

export const Watch = () => {
  const { videoId } = useParams();
  const { user } = useAuth();
  const [video, setVideo] = useState(null);
  const [summary, setSummary] = useState(null);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [subscribed, setSubscribed] = useState(false);
  const [subCount, setSubCount] = useState(0);

  useEffect(() => {
    if (!videoId) return;
    getVideoByIdApi(videoId).then((v) => {
      setVideo(v);
      setLikeCount(v.likes?.length || 0);
      setLiked(user ? v.likes?.includes(user._id) : false);
      setSubscribed(v.owner?.isSubscribed || false);
      setSubCount(v.owner?.subscriberCount ?? v.owner?.subscribers?.length ?? 0);
    });
    getVideoSummaryApi(videoId).then(setSummary).catch(() => {});
  }, [videoId, user]);

  const handleLike = async () => {
    if (!user) return toast.error("Sign in to like videos");
    if (!videoId) return;
    const res = await toggleLikeApi(videoId);
    setLiked(res.liked);
    setLikeCount(res.likeCount);
  };

  const handleSubscribe = async () => {
    if (!user) return toast.error("Sign in to subscribe");
    if (!video) return;
    const res = await toggleSubscriptionApi(video.owner._id);
    setSubscribed(res.subscribed);
    setSubCount(res.subscriberCount);
  };

  if (!video) return <p className="py-20 text-center text-mist">Loading video...</p>;

  return (
    <div className="mx-auto max-w-5xl">
      <div className="overflow-hidden rounded-xl2 border border-line bg-black">
        <video src={video.videoFile} controls className="aspect-video w-full" poster={video.thumbnail} />
      </div>

      <h1 className="mt-4 font-display text-xl font-semibold">{video.title}</h1>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link to={`/channel/${video.owner.username}`}>
            <img src={video.owner.avatar} className="h-11 w-11 rounded-full object-cover" alt="" />
          </Link>
          <div>
            <Link to={`/channel/${video.owner.username}`} className="font-medium hover:text-signal">
              {video.owner.fullName}
            </Link>
            <p className="text-xs text-mist">{subCount} subscribers</p>
          </div>
          <button
            onClick={handleSubscribe}
            className={`ml-2 flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ${
              subscribed ? "bg-surfaceRaised text-mist" : "bg-signal text-white"
            }`}
          >
            <Bell size={14} /> {subscribed ? "Subscribed" : "Subscribe"}
          </button>
        </div>

        <button
          onClick={handleLike}
          className={`flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm ${liked ? "text-signal border-signal" : ""}`}
        >
          <ThumbsUp size={16} /> {likeCount}
        </button>
      </div>

      {summary?.summary && (
        <div className="mt-5 rounded-xl2 border border-line bg-surface p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-signal">
            <Sparkles size={16} /> AI Summary
          </div>
          <p className="text-sm text-mist">{summary.summary}</p>
          {summary.tags?.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {summary.tags.map((t) => (
                <span key={t} className="rounded-full bg-surfaceRaised px-3 py-1 text-xs text-mist">#{t}</span>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="mt-5 rounded-xl2 border border-line bg-surface p-4 text-sm text-mist">
        <p>{formatViews(video.views)} · {timeAgo(video.createdAt)}</p>
        <p className="mt-2">{video.description}</p>
      </div>

      <CommentSection videoId={video._id} />
    </div>
  );
};
