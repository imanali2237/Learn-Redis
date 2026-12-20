import express from "express";
import Redis from "ioredis";
import { generateOTP, otpKey } from "./utils/utils.js";
const app = express();
app.use(express.json());

const redis = new Redis(process.env.Redis_URL || "redis://localhost:6379");

app.post("/otp", async (req, res) => {
  const otp = generateOTP();
  const { email } = req.body;
  await redis.set(otpKey(email), otp, "EX", 60);
  res.json({
    success: true,
    otp,
  });
});

app.post("/otp/verify", async (req, res) => {
  const { email, code } = req.body;
  const savedOtp = await redis.get(otpKey(email));
  if (!savedOtp || savedOtp !== code) {
    return res.status(400).json({ message: "Invalid Or Expired Otp" });
  }

  await redis.del(otpKey(email));
  return res.json({
    success: true,
    message: "Verification Completed",
  });
});

app.get("/otp/:email/ttl",async (req,res)=>{
    const {email}=req.params;
    const ttl=await redis.ttl(otpKey(email))
    return res.json({
        ttl
    })
})

app.listen(3000, () => {
  console.log("Server is Running at 3000 port");
});
