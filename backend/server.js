import app from "./src/app.js";
import connectDb  from "./src/config/mongodb.js";
import { connectMyDb } from "./src/config/mysql.js";

connectDb();
connectMyDb();




app.listen(3030, ()=>{
    console.log("Server is running on port 3030...");
})