import express from "express"
import Redis from "ioredis"

const app = express();
const redis = new Redis();
app.use(express.json());

// 1. Create user
app.post("/user/:id", async (req, res) => {
    const { id } = req.params;

    // ZREVRANK returns null if the user isn't on the board yet
    const exists = await redis.zrevrank("leaderboard", id);
    if (exists !== null) {
        return res.status(400).json({ message: "user already exists" });
    }

    await redis.zincrby("leaderboard", 0, id); // adds user with 0 points
    await redis.incr("total:players");

    res.json({ success: true, message: "user created" });
});

// 2. Change score
app.post("/user/:id/score", async (req, res) => {
    const { id } = req.params;
    const { points } = req.body; // e.g. { "points": 10 }

    const score = await redis.zincrby("leaderboard", points, id);
    await redis.incr("total:answers");

    res.json({ success: true, score: Number(score) });
});

// 3. Top 5
app.get("/leaderboard", async (req, res) => {
    const data = await redis.zrevrange("leaderboard", 0, 4, "WITHSCORES");

    const top = [];
    for (let i = 0; i < data.length; i += 2) {
        top.push({ id: data[i], score: Number(data[i + 1]) });
    }

    res.json(top);
});

// 4. One user's rank
app.get("/user/:id/rank", async (req, res) => {
    const { id } = req.params;

    const rank = await redis.zrevrank("leaderboard", id);
    if (rank === null) {
        return res.status(404).json({ message: "user not found" });
    }

    res.json({ id, rank: rank + 1 });
});

app.listen(3000, () => console.log("running on 3000"));