const allowedOrigin = (process.env.FRONTEND_URL || "").replace(/\/$/, "");

const corsOptions = {
    origin(origin, callback) {
        if (!origin) return callback(null, true);

        const incoming = origin.replace(/\/$/, "");

        if (
            incoming === allowedOrigin ||
            incoming.startsWith("http://localhost:")
        ) {
            return callback(null, true);
        }

        console.log("Blocked Origin:", incoming);
        callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
};

module.exports = { corsOptions };
