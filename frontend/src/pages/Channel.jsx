import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Bell } from "lucide-react";
import { getChannelProfileApi } from "../api/user.api";
import { getChannelVideosApi } from "../api/video.api";
import { toggleSubscriptionApi } from "../api/subscription.api";
import { VideoCard } from "../components/VideoCard";
import { useAuth } from "../context/AuthContext";

export const Channel = () => {
  const { username } = useParams();
  const { user: me } = useAuth();
  const [channel, setChannel] = useState(null);
  const [videos, setVideos] = useState([]);

  useEffect(() => {
    if (!username) return;
    getChannelProfileApi(username).then((c) => {
      setChannel(c);
      getChannelVideosApi(c._id).then(setVideos);
    });
  }, [username]);

  const handleSubscribe = async () => {
    if (!channel) return;
    const res = await toggleSubscriptionApi(channel._id);
    setChannel({ ...channel, isSubscribed: res.subscribed, subscriberCount: res.subscriberCount });
  };

  if (!channel) return <p className="py-20 text-center text-mist">Loading channel...</p>;

  return (
    <div>
      {channel.coverImage && (
        <div className="h-40 w-full overflow-hidden rounded-xl2 bg-surfaceRaised sm:h-56">
          <img src={channel.coverImage} className="h-full w-full object-cover" alt="" />
        </div>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <img src={channel.avatar} className="h-20 w-20 rounded-full border border-line object-cover" alt="" />
        <div className="flex-1">
          <h1 className="font-display text-2xl font-semibold">{channel.fullName}</h1>
          <p className="text-sm text-mist">@{channel.username} · {channel.subscriberCount ?? 0} subscribers</p>
        </div>
        {me && me.username !== channel.username && (
          <button
            onClick={handleSubscribe}
            className={`flex items-center gap-2 rounded-full px-5 py-2 text-sm font-medium ${
              channel.isSubscribed ? "bg-surfaceRaised text-mist" : "bg-signal text-white"
            }`}
          >
            <Bell size={14} /> {channel.isSubscribed ? "Subscribed" : "Subscribe"}
          </button>
        )}
      </div>
      {channel.bio && <p className="mt-4 max-w-2xl text-sm text-mist">{channel.bio}</p>}

      <h2 className="mb-4 mt-8 font-display text-lg font-medium">Videos</h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {videos.map((v) => <VideoCard key={v._id} video={v} />)}
      </div>
    </div>
  );
};
