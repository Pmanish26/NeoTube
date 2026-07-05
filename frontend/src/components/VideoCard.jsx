import React from "react";
import { Link } from "react-router-dom";
import { formatDuration, formatViews, timeAgo } from "../utils/format";

export const VideoCard = ({ video }) => {
  return (
    <Link to={`/watch/${video._id}`} className="group block">
      <div className="relative overflow-hidden rounded-xl2 border border-line bg-surface">
        <img
          src={video.thumbnail}
          alt={video.title}
          className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-xs font-medium">
          {formatDuration(video.duration)}
        </span>
        {typeof video.relevanceScore === "number" && (
          <span className="absolute left-2 top-2 rounded-full bg-signal/90 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide">
            AI match {(video.relevanceScore * 100).toFixed(0)}%
          </span>
        )}
      </div>
      <div className="mt-3 flex gap-3">
        <img src={video.owner?.avatar} alt="" className="h-9 w-9 shrink-0 rounded-full border border-line object-cover" />
        <div className="min-w-0">
          <h3 className="line-clamp-2 font-medium leading-snug group-hover:text-signal">{video.title}</h3>
          <p className="mt-1 truncate text-sm text-mist">{video.owner?.fullName}</p>
          <p className="text-sm text-mist">
            {formatViews(video.views)} · {timeAgo(video.createdAt)}
          </p>
        </div>
      </div>
    </Link>
  );
};
