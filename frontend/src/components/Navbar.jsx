import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, Upload, Bell, Menu } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export const Navbar = ({ onMenuClick }) => {
  const [query, setQuery] = useState("");
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <header className="sticky top-0 z-40 flex items-center gap-4 border-b border-line bg-ink/95 px-4 py-3 backdrop-blur">
      <button onClick={onMenuClick} className="rounded-lg p-2 hover:bg-surfaceRaised focus-ring lg:hidden">
        <Menu size={20} />
      </button>

      <Link to="/" className="flex items-center gap-2 shrink-0">
        <span className="relative flex h-3 w-3">
          <span className="tally-dot absolute inline-flex h-3 w-3 rounded-full bg-signal" />
        </span>
        <span className="font-display text-xl font-700 tracking-tight">NeoTube</span>
      </Link>

      <form onSubmit={handleSearch} className="mx-auto hidden max-w-xl flex-1 md:flex">
        <div className="flex w-full items-center rounded-full border border-line bg-surface focus-within:border-signal">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search — try natural language, e.g. 'quick beginner cooking ideas'"
            className="w-full bg-transparent px-4 py-2 text-sm outline-none placeholder:text-mist"
          />
          <button type="submit" className="px-4 text-mist hover:text-white focus-ring">
            <Search size={18} />
          </button>
        </div>
      </form>

      <div className="ml-auto flex items-center gap-3">
        {user ? (
          <>
            <Link to="/upload" className="hidden items-center gap-2 rounded-full border border-line px-4 py-2 text-sm hover:border-signal sm:flex focus-ring">
              <Upload size={16} /> Upload
            </Link>
            <button className="rounded-full p-2 hover:bg-surfaceRaised focus-ring">
              <Bell size={20} />
            </button>
            <Link to={`/channel/${user.username}`}>
              <img src={user.avatar} alt={user.username} className="h-9 w-9 rounded-full border border-line object-cover" />
            </Link>
            <button onClick={logout} className="hidden text-sm text-mist hover:text-white sm:block">
              Log out
            </button>
          </>
        ) : (
          <Link to="/login" className="rounded-full bg-signal px-5 py-2 text-sm font-medium text-white hover:bg-signal/90 focus-ring">
            Sign in
          </Link>
        )}
      </div>
    </header>
  );
};
