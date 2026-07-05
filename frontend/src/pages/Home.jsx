import React, { useEffect, useState } from "react";
import { getVideosApi } from "../api/video.api";
import { VideoCard } from "../components/VideoCard";

const CATEGORIES = ["All", "Music", "Gaming", "Education", "Tech", "Sports", "Comedy", "Vlogs"];

export const Home = () => {
  const [videos, setVideos] = useState([]);
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getVideosApi({ category: category === "All" ? undefined : category })
      .then((data) => setVideos(data.videos))
      .finally(() => setLoading(false));
  }, [category]);

  return (
    <div>
      <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm transition-colors ${
              category === c ? "bg-white text-ink" : "bg-surfaceRaised text-mist hover:text-white"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-video rounded-xl2 bg-surfaceRaised" />
              <div className="mt-3 h-4 w-3/4 rounded bg-surfaceRaised" />
            </div>
          ))}
        </div>
      ) : videos.length === 0 ? (
        <p className="py-20 text-center text-mist">No videos yet. Be the first to upload one.</p>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {videos.map((v) => (
            <VideoCard key={v._id} video={v} />
          ))}
        </div>
      )}
    </div>
  );
};
