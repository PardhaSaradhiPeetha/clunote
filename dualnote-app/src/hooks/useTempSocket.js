import { useEffect, useRef } from "react";
import { io } from "socket.io-client";

import { API_URL } from "../api";

export function useTempSocket({ code, onUpdate, onDelete }) {
  const socketRef = useRef(null);

  useEffect(() => {
    if (!code) return;

    const socket = io(API_URL, {
      withCredentials: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("Connected:", socket.id);

      socket.emit("temp:join", { code }, (response) => {
        console.log("Join Response:", response);
      });
    });

    socket.on("connect_error", (err) => {
      console.error("Connect Error:", err.message);
      console.error(err);
    });

    socket.on("disconnect", (reason) => {
      console.log("Disconnected:", reason);
    });

    socket.on("temp:update", (data) => {
      if (data.code === code) {
        onUpdate?.(data);
      }
    });

    socket.on("temp:deleted", (data) => {
      if (data.code === code) {
        onDelete?.(data);
      }
    });

    return () => {
      socket.off("connect");
      socket.off("connect_error");
      socket.off("disconnect");
      socket.off("temp:update");
      socket.off("temp:deleted");

      socket.disconnect();
      socketRef.current = null;
    };
  }, [code, onUpdate, onDelete]);

  return socketRef;
}