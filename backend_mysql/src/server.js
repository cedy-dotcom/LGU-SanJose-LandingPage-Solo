import express from "express";
import { Server } from "socket.io";
import http from "http";
import authRoutes from './routes/authRoutes.js'
import cors from 'cors'
import dotenv from 'dotenv'
import cookieParser from 'cookie-parser'
import path from "path";

//API Route
import publicRoute from "./routes/publicRoute.js";
import mapRoute from "./routes/mapRoute.js";
import mayorRoute from "./routes/mayorRoute.js";
import executivesRoute from "./routes/executivesRoute.js";
import legislativeRoute from "./routes/legislativeRoute.js";
import tourismRoute from "./routes/tourismRoute.js";
import barangaysRoute from "./routes/barangaysRoute.js";
import barangayOfficialsRoute from "./routes/barangayOfficialsRoute.js";
import homepageRoute from "./routes/homepageRoute.js";
import eventsRoute from "./routes/eventsRoute.js";
import utilityLocationRoute from "./routes/utilityLocationRoute.js";
import reportRoutes from "./routes/reportRoutes.js";
import uploadRoute from "./routes/uploadRoute.js";
import { protectRoutes } from "./middlewares/authMiddlewares.js";

// Socket.IO
import { initializeReportSocket } from "./socket/reportSocket.js";

const app = express();
const server = http.createServer(app);

// Socket.IO initialization with proper CORS configuration
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
  transports: ['websocket', 'polling'],
  pingInterval: 25000,
  pingTimeout: 60000,
});

dotenv.config();

// CORS configuration that's flexible for development (same hostname, port 5173)
const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests from any origin on port 5173 (frontend ports)
    if (!origin || origin.includes(':5173')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
};

app.use(cors(corsOptions))

//Body Parsing Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Add debugging middleware for cookies
app.use((req, res, next) => {
  if (req.path.includes('/api/reports')) {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`, {
      origin: req.get('origin'),
      hasJwtCookie: !!req.cookies.jwt,
      allCookies: Object.keys(req.cookies),
      credentials: req.headers.cookie ? 'sent' : 'not sent'
    });
  }
  next();
});

// Serve the uploads folder as static
app.use("/uploads", express.static(path.join(process.cwd(), "src/uploads")));

//API Public Routes
app.use("/api/public", publicRoute);
app.use("/api/map", mapRoute);
app.use("/api/upload", uploadRoute);

//API Admin Routes
app.use('/api/auth', authRoutes);
app.use("/api/mayor", protectRoutes, mayorRoute);
app.use("/api/executives", protectRoutes, executivesRoute);
app.use("/api/legislative", protectRoutes, legislativeRoute);
app.use("/api/tourism", protectRoutes, tourismRoute);
app.use("/api/barangays", protectRoutes, barangaysRoute);
app.use("/api/barangays/officials", protectRoutes, barangayOfficialsRoute);
app.use("/api/homepage", protectRoutes, homepageRoute);
app.use("/api/events", protectRoutes, eventsRoute);
app.use("/api/utility-locations", protectRoutes, utilityLocationRoute);
app.use("/api/reports", reportRoutes);

// Initialize Socket.IO handlers
initializeReportSocket(io);

// Make io accessible to routes for emitting events
app.set('io', io);

// Socket.IO connection handler for debugging
io.on('connection', (socket) => {
  console.log(`[Socket.IO] New connection: ${socket.id}`);

  socket.on('disconnect', () => {
    console.log(`[Socket.IO] Disconnection: ${socket.id}`);
  });

  socket.on('error', (error) => {
    console.error(`[Socket.IO] Error for socket ${socket.id}:`, error);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`✓ Server running at http://localhost:${PORT}`);
    console.log(`✓ Socket.IO available at ws://localhost:${PORT}`);
})