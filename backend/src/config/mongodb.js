import mongoose from "mongoose";
import config from "./config.js"; 


async function connectDb()
{
    try{
        await mongoose.connect(config.MONGO_URI);
        console.log("Successfully connected to mongoDb");
    }catch(err)
    {
        throw new Error("Error connecting to MongoDb: " + err.message);
    }
}

export default connectDb;