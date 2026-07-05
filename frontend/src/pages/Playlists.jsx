import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ListVideo, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { createPlaylistApi, getUserPlaylistsApi } from "../api/playlist.api";
import { useAuth } from "../context/AuthContext";

export const Playlists = () => {
  const { user } = useAuth();
  const [playlists, setPlaylists] = useState([]);
  const [name, setName] = useState("");

  useEffect(() => {
    if (user) getUserPlaylistsApi(user._id).then(setPlaylists);
  }, [user]);

  const create = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      const playlist = await createPlaylistApi({ name });
      setPlaylists([playlist, ...playlists]);
      setName("");
      toast.success("Playlist created");
    } catch {
      toast.error("Couldn't create playlist");
    }
  };

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-semibold">Your playlists</h1>
      <form onSubmit={create} className="mb-8 flex max-w-md gap-2">
        <input
          value={name} onChange={(e) => setName(e.target.value)} placeholder="New playlist name"
          className="flex-1 rounded-lg border border-line bg-surface px-4 py-2 text-sm outline-none focus:border-signal"
        />
        <button className="flex items-center gap-2 rounded-lg bg-signal px-4 py-2 text-sm font-medium">
          <Plus size={16} /> Create
        </button>
      </form>
      {playlists.length === 0 ? (
        <p className="py-10 text-center text-mist">No playlists yet.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {playlists.map((p) => (
            <Link key={p._id} to={`/playlist/${p._id}`} className="rounded-xl2 border border-line bg-surface p-4 hover:border-signal">
              <div className="mb-2 flex items-center gap-2 text-signal"><ListVideo size={18} /> {p.name}</div>
              <p className="text-sm text-mist">{p.videos.length} videos</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
