import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { clearWatchHistoryApi, getWatchHistoryApi } from "../api/user.api";
import { VideoCard } from "../components/VideoCard";

export const History = () => {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    getWatchHistoryApi().then(setHistory);
  }, []);

  const clear = async () => {
    await clearWatchHistoryApi();
    setHistory([]);
    toast.success("Watch history cleared");
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold">Watch history</h1>
        {history.length > 0 && (
          <button onClick={clear} className="text-sm text-mist hover:text-signal">Clear all</button>
        )}
      </div>
      {history.length === 0 ? (
        <p className="py-20 text-center text-mist">Videos you watch will show up here.</p>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {history.map((h) => <VideoCard key={h._id} video={h.video} />)}
        </div>
      )}
    </div>
  );
};
