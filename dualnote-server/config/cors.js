const parseOrigins = (value = "") =>
    value
        .split(",")
        .map((origin) => origin.trim().replace(/\/$/, ""))
        .filter(Boolean);

const allowedOrigins = new Set([
    ...parseOrigins(process.env.FRONTEND_URL),
    ...parseOrigins(process.env.FRONTEND_URLS)
]);

const corsOptions = {
    origin(origin, callback) {
        if (!origin) return callback(null, true);

        const incoming = origin.replace(/\/$/, "");

        if (
            allowedOrigins.has(incoming) ||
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