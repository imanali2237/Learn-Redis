import express from "express";
import Redis from "ioredis";
const app = express();
app.use(express.json());

const redis = new Redis(process.env.Redis_URL || "redis://localhost:6379");

const BANNER_KEY = "app:banner";

app.post("/banner", async (req, res) => {
  const { value } = req.body || "Welcome to our Website";
  await redis.set(BANNER_KEY, value);
  res.json({ success: true });
});

app.get("/banner", async (req, res) => {
  const value = await redis.get(BANNER_KEY);
  res.json({ success: true, response: value });
});
app.delete("/banner", async (req, res) => {
  await redis.del(BANNER_KEY);
  res.json({ success: true });
});
app.get("/banner/exist", async (req, res) => {
  const exist = await redis.exists(BANNER_KEY);
  res.json({ success: true, exist:Boolean(exist) });
});

app.listen(3000, () => {
  console.log("Server is Running at 3000 port");
});
