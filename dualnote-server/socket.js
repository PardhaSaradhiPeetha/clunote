const { Server } = require("socket.io");
const TempFiles = require("./models/TempFilesService");

const TEMP_CODE_REGEX = /^[a-z0-9]{6}$/i;
const tempRoom = (code) => `temp:${code.toLowerCase()}`;

const setupSockets = (httpServer, corsOptions) => {
    const io = new Server(httpServer, {
        cors: corsOptions,
    });

    io.on("connection", (socket) => {
        console.log("Connected:", socket.id);

        socket.on("disconnect", (reason) => {
            console.log("Disconnected:", socket.id, reason);
        });

        socket.on("error", (err) => {
            console.error("Socket Error:", err);
        });

        // Join temporary room
        socket.on("temp:join", async ({ code } = {}, ack) => {
            try {
                if (!TEMP_CODE_REGEX.test(String(code || ""))) {
                    return ack?.({
                        success: false,
                        error: "Invalid temp code",
                    });
                }

                const normalizedCode = code.toLowerCase();
                const room = tempRoom(normalizedCode);

                socket.join(room);

                const clients = await io.in(room).fetchSockets();

                console.log(
                    `${socket.id} joined ${room} (${clients.length} client(s))`
                );

                ack?.({
                    success: true,
                    peers: Math.max(clients.length - 1, 0),
                });
            } catch (err) {
                console.error("temp:join:", err);
                ack?.({
                    success: false,
                    error: "Join failed",
                });
            }
        });

        // Sync updates
        socket.on("temp:update", async ({ code, title, content } = {}, ack) => {
            try {
                if (!TEMP_CODE_REGEX.test(String(code || ""))) {
                    return ack?.({
                        success: false,
                        error: "Invalid temp code",
                    });
                }

                const normalizedCode = code.toLowerCase();
                const room = tempRoom(normalizedCode);

                if (!socket.rooms.has(room)) {
                    socket.join(room);
                }

                console.log(`Update received for ${normalizedCode}`);

                const result = await TempFiles.saveOrDelete(
                    normalizedCode,
                    title,
                    content
                );

                if (!result.stored) {
                    console.log(`Deleted ${normalizedCode}`);

                    socket.to(room).emit("temp:deleted", {
                        code: normalizedCode,
                    });

                    return ack?.({
                        success: true,
                        ...result,
                    });
                }

                socket.to(room).emit("temp:update", {
                    code: normalizedCode,
                    title: title || "Untitled",
                    content: content || "",
                    updatedAt: Date.now(),
                });

                ack?.({
                    success: true,
                    ...result,
                });
            } catch (err) {
                console.error("temp:update:", err);

                ack?.({
                    success: false,
                    error: "Save failed",
                });
            }
        });
    });

    return io;
};

module.exports = { setupSockets };