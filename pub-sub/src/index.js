import Redis from "ioredis"
import express from "express"
const app=express();
app.use(express.json())

const publisher=new Redis(process.env.REDIS_URL||"redis://localhost:6379")

app.post("/notifications",async(req,res)=>{
    const payload={
        title:req.body.title||"Default Title",
        createdAt:new Date().toISOString()
    }
    const receiver=await publisher.publish("notifications",JSON.stringify(payload))
    res.json({message:`Notification sent to ${receiver} subscribers`})
})

app.listen(3000,()=>{
    console.log("Api server running on 3000")
})