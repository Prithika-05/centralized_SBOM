
import express, { type Express } from "express";
import cors from "cors";

export function setupMiddleware(app: Express): void {
  const isProduction = process.env.NODE_ENV === "production";

  const envOrigins = (process.env.FRONTEND_URL ?? "")
    .split(",")
    .map(url => url.trim())
    .filter(Boolean);

  const configuredOrigins = [
    ...envOrigins,
    ...(isProduction ? [] : ["http://localhost:5173"])
  ];

  const allowedOrigins = configuredOrigins
    .filter((origin): origin is string => Boolean(origin))
    .map(origin => origin.replace(/\/$/, ""));

  if (isProduction && !process.env.FRONTEND_URL) {
    throw new Error(
      "FRONTEND_URL must be configured in production"
    );
  }

  app.use(cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header, such as
      // server-to-server and command-line requests.
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin.replace(/\/$/, ""))) {
        return callback(null, true);
      }

      return callback(
        new Error(`Origin not allowed by CORS: got "${origin}", allowed: [${allowedOrigins.join(", ")}]`)
      );

    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
  }));

  app.use(express.json({ limit: "10mb" }));

}
