import express from "express";
import cors from "cors";

import routesRouter from "./routes/routes.js";
import boatsRouter from "./routes/boats.js";
import paymentsRouter from "./routes/payments.js";
import searchRouter from "./routes/search.js";

const app = express();
const PORT = Number(process.env.PORT ?? 4000);

// initialize database if required
import { initDatabase } from "./database/init.js";
try {
  initDatabase();
  console.log('Database initialized');
} catch (err) {
  console.warn('Database init error:', err.message);
}

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

app.use("/api/routes", routesRouter);
app.use("/api/boats", boatsRouter);
app.use("/api/payments", paymentsRouter);
app.use("/api/search", searchRouter);

import authRouter from "./routes/auth.js";
import bookingsRouter from "./routes/bookings.js";
import adminRouter from "./routes/admin.js";
app.use('/api/auth', authRouter);
app.use('/api/bookings', bookingsRouter);
app.use('/api/admin', adminRouter);

app.use("/api/*", (req, res) => {
  res.status(404).json({ message: "Not found" });
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({ message: "Invalid JSON payload" });
  }

  console.error("API error:", err);
  if (err?.status) {
    return res.status(err.status).json({ message: err.message });
  }
  return res.status(500).json({ message: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Backend API server listening on http://localhost:${PORT}`);
});

export default app;
