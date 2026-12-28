
import express, { type Express } from "express";
import cors from "cors";

export function setupMiddleware(app: Express): void {
  const allowedOrigins = [
    "http://localhost:5173",
    process.env.FRONTEND_URL
  ].filter((origin): origin is string => Boolean(origin));

  app.use(cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
  }));

  app.use(express.json({ limit: "10mb" }));
}
