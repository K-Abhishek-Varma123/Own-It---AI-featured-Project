
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import pool from "../config/mysql.js";
import crypto from "crypto";
import config from "../config/config.js";

async function registerUser(req,res)
{
    try{
        const { username, email, password } = req.body;
        if(!username || !email || !password)
        {
            return res.status(400).json({
                message: "missing username, email or password"
            });
        }
        const [existing] = await pool.execute(
            "select id from users where email = ?",
            [email]
        );
        //fetched from db.
        console.log(existing);
        if(existing.length > 0)
        {
            return res.status(409).json({
                message: "User Already Exist"
            });
        }
        const password_hash = await bcrypt.hash(password,10);
        const userId = crypto.randomUUID();

        await pool.execute(
            "insert into users (id,username,email,password_hash) values (?,?,?,?)",
            [userId, username,email,password_hash]
        );

        const token = jwt.sign({
            id: userId
        },config.JWT_SECRET,{
            expiresIn: "7d"
        });

        res.cookie("token",token,{
            httpOnly: true,
            secure: true,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000 //7days.
        })
        res.status(201).json({
            message: "User Registerd Successfully",
            user: {
                id:userId,
                username,
                email
            }
        });
    } 
    catch(err)
    {
        console.log( err.message || "Error in register user");
        return res.status(500).json({
            message: "Server Error during register"
        })
    }
}

async function login(req,res) {
    try{
        const { email,password } = req.body;
        if(!email || !password)
        {
            return res.status(400).json({
                message: "email or password missing"
            })
        }
        const [existing] = await pool.execute(
            "select id, username, password_hash from users where email = ?",
            [email]
        )
        console.log(existing);

        const username = existing[0].username;
        const user_id = existing[0].id;
        
        if(existing.length === 0)
        {
            return res.status(401).json({
                message: "User Not Found"
            })
        }
        const check = await bcrypt.compare(password,existing[0].password_hash);
        if(!check)
        {
            return res.status(409).json({
                message: "email or password is incorrect"
            });
        }
        const token = jwt.sign({
            id: user_id
        },config.JWT_SECRET,{expiresIn: "7d"});

        res.cookie("token",token,{
            httpOnly: true,
            secure: true,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000 //7days.
        })
        res.status(200).json({
            message: "Login Successfully",
            user: {
                id: user_id,
                username,
                email
            }
        });
    }
    catch(err)
    {
        console.log(err.message || "Login failed");
        return res.status(500).json({
            message: "Login failed due to server side error"
        })
    }
}

async function logout(req,res) {
    const token = req.cookies.token;
    if(!token)
    {
        return res.status(401).json({
            message: "token not found"
        })
    }
    res.clearCookie("token",{
        httpOnly:true,
        sameSite:"strict"
    });
    res.status(200).json({
        message: "Logged out Sucessfully"
    })
}

async function authMe(req,res) {
    const userId = req.userId;
    const [existing] = await pool.execute(
        "select username from users where id = ?",
        [userId]
    );
    if(existing.length == 0)
    {
        return res.status(403).json({
            message: "User Not found"
        });
    }
    res.status(200).json({
        message: "User Found"
    });
}

export default { registerUser, login, logout, authMe }