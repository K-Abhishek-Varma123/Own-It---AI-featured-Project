import app from "./src/app.js";
import connectDb  from "./src/config.js/mongodb.js";
import { connectMyDb } from "./src/config.js/mysql.js";

connectDb();
connectMyDb();




app.listen(3030, ()=>{
    console.log("Server is running on port 3030...");
})