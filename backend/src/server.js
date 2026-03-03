import express from "express";
import { config } from "dotenv";
import { connectDB,  } from "./config/db.js";

//Import Route
import mayorRoute from "./routes/mayorRoute.js"

config();
connectDB();

const app = express();

//API Routes
app.use("/mayor", mayorRoute);



const PORT = 5001;
const server = app.listen(PORT, () => {
    console.log(`Serve at http://localhost:${PORT}`)
});
