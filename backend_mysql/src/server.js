import express from "express";
import mayorRoute from "./routes/mayorRoute.js";


const app = express();

//Body Parsing Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


//API Routes
app.use("/", mayorRoute);

const PORT = 4000;
const server = app.listen(PORT, () => {
    console.log(`Serve at http://localhost:${PORT}`);
})