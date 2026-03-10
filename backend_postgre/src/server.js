import express from "express";
import authRoutes from './routes/authRoutes.js'
import cors from 'cors'
import dotenv from 'dotenv'
//API Route
import mayorRoute from "./routes/mayorRoute.js";

const app = express()
dotenv.config();

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}))
//to parse new data to json format to upload to database
app.use(express.json());
app.use(express.urlencoded({extended: true}))

app.use("/mayor", mayorRoute);
app.use('/api/auth', authRoutes);

const PORT = process.env.PORT || 3000

app.listen(PORT,()=>{
    console.log(`Server running on port ${PORT}`)
})