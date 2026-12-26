import dotenv from "dotenv";

dotenv.config();

if(!process.env.MONGO_URI)
{
    throw new Error("MONGO_URI  is not defined in environment variable");
}
if(!process.env.MYSQL_HOST)
{
    throw new Error("MYSQL_HOST  is not defined in environment variable");
}
if(!process.env.MYSQL_USER)
{
    throw new Error("MYSQL_USER  is not defined in environment variable");
}
if(!process.env.MYSQL_PASSWORD)
{
    throw new Error("MYSQL_PASSWORD  is not defined in environment variable");
}
if(!process.env.MYSQL_DATABASE)
{
    throw new Error("MYSQL_DATABASE  is not defined in environment variable");
}
if(!process.env.JWT_SECRET)
{
    throw new Error("JWT_SECRET is not defined in env variable");
}
if(!process.env.API_KEY)
{
    throw new Error("API_KEY is not defined in env variable");
}
const config = {
    MONGO_URI: process.env.MONGO_URI,
    MYSQL_HOST: process.env.MYSQL_HOST,
    MYSQL_USER: process.env.MYSQL_USER,
    MYSQL_PASSWORD: process.env.MYSQL_PASSWORD,
    MYSQL_DATABASE: process.env.MYSQL_DATABASE,
    JWT_SECRET: process.env.JWT_SECRET,
    API_KEY: process.env.API_KEY
}


export default config;