import { useEffect, useRef } from "react";
import { io } from "socket.io-client";

import { API_URL } from "../api";

export function useTempSocket({ code, onUpdate, onDelete }) {
  const socketRef = useRef(null);

  useEffect(() => {
    if (!code) return undefined;

    const socket = io(API_URL, {
      withCredentials: true,
      transports: ["websocket", "polling"],
    });

    socketRef.current = socket;
    socket.emit("temp:join", { code });

    socket.on("temp:update", (data) => {
      if (data.code === code) onUpdate?.(data);
    });

    socket.on("temp:deleted", (data) => {
      if (data.code === code) onDelete?.(data);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [code, onDelete, onUpdate]);

  return socketRef;
}
