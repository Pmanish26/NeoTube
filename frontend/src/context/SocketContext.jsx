import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import toast from "react-hot-toast";
import { useAuth } from "./AuthContext";

const SocketContext = createContext({ socket: null });

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const socketRef = useRef(null);
  const [, forceRender] = useState(0);

  useEffect(() => {
    const socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5000", {
      withCredentials: true,
      autoConnect: !!user,
    });

    socket.on("notification", (n) => toast(n.message, { icon: "🔔" }));
    socket.on("new-video", (v) => toast(`${v.channel} just uploaded: ${v.title}`, { icon: "📹" }));

    socketRef.current = socket;
    if (user) socket.connect();
    forceRender((n) => n + 1);

    return () => {
      socket.disconnect();
    };
  }, [user]);

  return <SocketContext.Provider value={{ socket: socketRef.current }}>{children}</SocketContext.Provider>;
};

export const useSocket = () => useContext(SocketContext);
