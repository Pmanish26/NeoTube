import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { semanticSearchApi } from "../api/ai.api";
import { VideoCard } from "../components/VideoCard";

export const Search = () => {
  const [params] = useSearchParams();
  const q = params.get("q") || "";
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!q) return;
    setLoading(true);
    semanticSearchApi(q).then(setVideos).finally(() => setLoading(false));
  }, [q]);

  return (
    <div>
      <h2 className="mb-1 font-display text-xl font-semibold">Results for "{q}"</h2>
      <p className="mb-6 text-sm text-mist">
        Powered by Gemini embeddings — matches meaning, not just keywords.
      </p>
      {loading ? (
        <p className="py-20 text-center text-mist">Searching semantically...</p>
      ) : videos.length === 0 ? (
        <p className="py-20 text-center text-mist">No matching videos found.</p>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {videos.map((v) => <VideoCard key={v._id} video={v} />)}
        </div>
      )}
    </div>
  );
};
