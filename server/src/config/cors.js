const PRODUCTION_FRONTEND_ORIGIN = "https://throwback-fitness.vercel.app";
const DEV_LOCALHOST_ORIGINS = [
  "http://localhost:5173",
  "http://localhost:4173",
  "http://127.0.0.1:5173",
];

function normalizeOrigin(origin) {
  return origin.trim().replace(/\/+$/, "");
}

const envOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map(normalizeOrigin)
  .filter(Boolean);

export const allowedOrigins = Array.from(
  new Set([
    ...envOrigins,
    PRODUCTION_FRONTEND_ORIGIN,
    ...DEV_LOCALHOST_ORIGINS,
  ]),
);

export const corsOptions = {
  origin(origin, callback) {
    if (!origin) {
      return callback(null, true);
    }
    const normalized = normalizeOrigin(origin);
    if (allowedOrigins.includes(normalized)) {
      return callback(null, true);
    }
    return callback(new Error(`Origin ${origin} not allowed by CORS`));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  optionsSuccessStatus: 204,
};
