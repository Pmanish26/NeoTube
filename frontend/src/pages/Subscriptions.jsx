import React, { useEffect, useState } from "react";
import { Users } from "lucide-react";
import { Link } from "react-router-dom";
import { getSubscribedChannelsApi } from "../api/subscription.api";

export const Subscriptions = () => {
  const [channels, setChannels] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSubscribedChannelsApi()
      .then(setChannels)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-6 flex items-center gap-2">
        <Users className="text-signal" size={22} />
        <h1 className="font-display text-2xl font-semibold">Subscriptions</h1>
      </div>

      {loading ? (
        <p className="py-20 text-center text-mist">Loading...</p>
      ) : channels.length === 0 ? (
        <p className="py-20 text-center text-mist">
          You haven't subscribed to any channels yet.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {channels.map((c) => (
            <Link
              key={c._id}
              to={`/channel/${c.username}`}
              className="flex items-center gap-3 rounded-xl2 border border-line bg-surface p-4 hover:border-signal"
            >
              <img src={c.avatar} alt={c.username} className="h-12 w-12 rounded-full object-cover" />
              <div className="min-w-0">
                <p className="truncate font-medium">{c.fullName}</p>
                <p className="truncate text-sm text-mist">@{c.username}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};