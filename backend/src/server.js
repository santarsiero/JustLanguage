import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

// --- DEV CORS: permissive so the frontend can talk to the API ---
app.use(cors({ origin: true })); // reflect request origin
app.options("*", cors()); // handle preflights

app.get("/health", (_req, res) => res.json({ ok: true }));

const PORT = Number(process.env.PORT) || 4000;
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});