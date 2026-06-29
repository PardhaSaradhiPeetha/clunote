const { Server } = require("socket.io");

const TempFiles = require("./models/TempFilesService");

const TEMP_CODE_REGEX = /^[a-z0-9]{6}$/i;
const tempRoom = (code) => `temp:${code.toLowerCase()}`;

const setupSockets = (httpServer, corsOptions) => {
    const io = new Server(httpServer, {
        cors: corsOptions,
    });

    io.on("connection", (socket) => {
        socket.on("temp:join", async ({ code } = {}, ack) => {
            if (!TEMP_CODE_REGEX.test(String(code || ""))) {
                ack?.({ success: false, error: "Invalid temp code" });
                return;
            }

            const normalizedCode = code.toLowerCase();
            const room = tempRoom(normalizedCode);

            socket.join(room);

            const clients = await io.in(room).fetchSockets();
            ack?.({ success: true, peers: Math.max(clients.length - 1, 0) });
        });

        socket.on("temp:update", async ({ code, title, content } = {}, ack) => {
            if (!TEMP_CODE_REGEX.test(String(code || ""))) {
                ack?.({ success: false, error: "Invalid temp code" });
                return;
            }

            const normalizedCode = code.toLowerCase();
            const room = tempRoom(normalizedCode);

            if (!socket.rooms.has(room)) {
                socket.join(room);
            }

            try {
                const result = await TempFiles.saveOrDelete(
                    normalizedCode,
                    title,
                    content
                );

                if (!result.stored) {
                    socket.to(room).emit("temp:deleted", { code: normalizedCode });
                    ack?.({ success: true, ...result });
                    return;
                }

                socket.to(room).emit("temp:update", {
                    code: normalizedCode,
                    title: title || "Untitled",
                    content: content || "",
                    updatedAt: Date.now(),
                });

                ack?.({ success: true, ...result });
            } catch (err) {
                console.error("socket temp:update:", err);
                ack?.({ success: false, error: "Save failed" });
            }
        });
    });

    return io;
};

module.exports = { setupSockets };
