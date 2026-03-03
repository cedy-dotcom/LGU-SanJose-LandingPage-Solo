import express from "express";
import mayorRoute from "./routes/mayorRoute.js"
const app = express();

app.use("/", mayorRoute);

const PORT = 4000;
const server = app.listen(PORT, () => {
    console.log(`Serve at http://localhost:${PORT}`);
})