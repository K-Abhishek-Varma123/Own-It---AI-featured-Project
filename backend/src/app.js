import express from "express";
import userrouter from "./routes/user.route.js";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import taskrouter from "./routes/task.route.js";
import cors from "cors";
import airouter from "./routes/ai.route.js";

const app = express();

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

app.use(express.json()); // for json to js object conversion.
app.use(morgan("dev"));
app.use(cookieParser());



app.use("/api",taskrouter);
app.use("/api/auth",userrouter);
app.use("/ai",airouter);

export default app;