
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import pool from "../config/mysql.js";
import crypto from "crypto";
import config from "../config/config.js";

async function userMiddleware(req,res,next)
{
    try{
        const token = req.cookies.token;
        if(!token)
        {
            return res.status(401).json({
                message: "Token not found reLogin"
            })
        }
        const decode = jwt.verify(token,config.JWT_SECRET);

        console.log(decode);
        req.userId = decode.id;
        next();
    }
    catch(err)
    {
        console.log(err.message || "Token verification failed");
        return res.status(403).json({
            message: "Token verification failed server side"
        })
    }
}
export default userMiddleware;