import React, { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { getRecommendationsApi } from "../api/ai.api";
import { VideoCard } from "../components/VideoCard";
import { useAuth } from "../context/AuthContext";

export const ForYou = () => {
  const { user } = useAuth();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    getRecommendationsApi().then(setVideos).finally(() => setLoading(false));
  }, [user]);

  return (
    <div>
      <div className="mb-6 flex items-center gap-2">
        <Sparkles className="text-signal" size={22} />
        <h2 className="font-display text-2xl font-semibold">For You</h2>
      </div>
      <p className="mb-6 max-w-2xl text-sm text-mist">
        Ranked by Gemini based on your recent watch history — this is where the platform's
        AI recommendation engine does the heavy lifting instead of a plain "most viewed" list.
      </p>
      {!user ? (
        <p className="py-20 text-center text-mist">Sign in to get personalized picks.</p>
      ) : loading ? (
        <p className="py-20 text-center text-mist">Curating your feed...</p>
      ) : videos.length === 0 ? (
        <p className="py-20 text-center text-mist">Watch a few videos and check back — recommendations improve over time.</p>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {videos.map((v) => <VideoCard key={v._id} video={v} />)}
        </div>
      )}
    </div>
  );
};
