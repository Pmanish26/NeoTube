import React from "react";
import { NavLink } from "react-router-dom";
import { Home, Sparkles, Clock, ListVideo, Users } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
    isActive ? "bg-surfaceRaised text-white" : "text-mist hover:bg-surfaceRaised hover:text-white"
  }`;

export const Sidebar = ({ open }) => {
  const { user } = useAuth();

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-30 w-60 shrink-0 border-r border-line bg-ink pt-20 transition-transform lg:static lg:translate-x-0 lg:pt-4 ${
        open ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <nav className="flex flex-col gap-1 px-3">
        <NavLink to="/" className={linkClass} end>
          <Home size={18} /> Home
        </NavLink>
        <NavLink to="/for-you" className={linkClass}>
          <Sparkles size={18} /> For You (AI)
        </NavLink>
        {user && (
          <>
            <NavLink to="/history" className={linkClass}>
              <Clock size={18} /> Watch history
            </NavLink>
            <NavLink to="/playlists" className={linkClass}>
              <ListVideo size={18} /> Playlists
            </NavLink>
            <NavLink to="/subscriptions" className={linkClass}>
              <Users size={18} /> Subscriptions
            </NavLink>
          </>
        )}
      </nav>
      <div className="mt-6 border-t border-line px-6 py-4 text-xs text-mist">
        NeoTube — built with the MERN stack, Gemini AI, and Socket.IO.
      </div>
    </aside>
  );
};
