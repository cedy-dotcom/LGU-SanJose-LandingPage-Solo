import express from "express";

//API Route
import mayorRoute from "./routes/mayorRoute.js";

const app = express()

//to parse new data to json format to upload to database
app.use(express.json());

app.use("/mayor", mayorRoute);

const port = process.env.PORT || 3000

app.listen(port,()=>{
    console.log(`Serve at http://localhost:${port}`)
})