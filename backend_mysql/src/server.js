import express from "express";
import authRoutes from './routes/authRoutes.js'
import cors from 'cors'
import dotenv from 'dotenv'
import cookieParser from 'cookie-parser'
import path from "path";

//API Route
import publicRoute from "./routes/publicRoute.js";
import mayorRoute from "./routes/mayorRoute.js";
import executivesRoute from "./routes/executivesRoute.js";
import tourismRoute from "./routes/tourismRoute.js";
import barangaysRoute from "./routes/barangaysRoute.js";
import barangayOfficialsRoute from "./routes/barangayOfficialsRoute.js";
import homepageRoute from "./routes/homepageRoute.js";
import eventsRoute from "./routes/eventsRoute.js";
import { protectRoutes } from "./middlewares/authMiddlewares.js";


const app = express();
dotenv.config();

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}))

//Body Parsing Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Serve the uploads folder as static
app.use("/uploads", express.static(path.join(process.cwd(), "src/uploads")));

//API Public Routes
app.use("/api/public", publicRoute);


//API Admin Routes
app.use('/api/auth', authRoutes);
app.use("/api/mayor", protectRoutes, mayorRoute);
app.use("/api/executives", protectRoutes, executivesRoute);
app.use("/api/tourism", protectRoutes, tourismRoute);
app.use("/api/barangays", protectRoutes, barangaysRoute);
app.use("/api/barangays/officials", protectRoutes, barangayOfficialsRoute);
app.use("/api/homepage", protectRoutes, homepageRoute);
app.use("/api/events", protectRoutes, eventsRoute);

const PORT = 3000;
const server = app.listen(PORT, () => {
    console.log(`Serve at http://localhost:${PORT}`);
})