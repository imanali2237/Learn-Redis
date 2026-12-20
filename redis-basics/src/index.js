import express from "express"
import Redis from "ioredis"
import mongoose from "mongoose"
const app=express();

const redis=new Redis(process.env.Redis_URL||"redis://localhost:6379")
const url=process.env.MONGO_URL||"mongodb://localhost:27017/mongo_redis"
app.get("/redis",async (req,res)=>{
    const reply=await redis.ping()
    res.json({redis:reply})
})

app.get("/mongo-test",async (req,res)=>{
    if(mongoose.connection.readyState===0){
        await mongoose.connect(url)
    }
    res.json({
        mongo:"connected",database:mongoose.connection.name
    })
    
})

app.listen(3000,()=>{
    console.log("Server is Running at 3000 port")
})