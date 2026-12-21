import express from "express";
import Redis from "ioredis";
const app = express();
app.use(express.json());
const redis = new Redis(process.env.Redis_URL || "redis://localhost:6379");

app.post("/user-profile/:id", async (req, res) => {
  const { data } = req.body;
  const raw = await redis.hset(`user:${req.params.id}.json`, data);
  return res.json({
    savedAs: "hash"
  });
});

app.get("/user-profile/:id", async (req, res) => {
  const raw = await redis.hgetall(`user:${req.params.id}.json`);
  return res.json({
    success: true,
    raw,
  });
});

app.listen(3000, () => {
  console.log("Server is Running at 3000 port");
});
  