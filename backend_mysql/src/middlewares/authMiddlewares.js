import jwt from 'jsonwebtoken'
import {prisma} from '../config/db.js'

export const protectRoutes = async (req, res, next) => {
    try {
        const token = req.cookies.jwt;

        if(!token){
            return res.status(401).json({message: 'Unauthorized - No token provided'});
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if(!decoded.id){
            return res.status(401).json({message: 'Invalid Token'});
        }

        const admin = await prisma.admin.findUnique({
            select: {
                id: true,
                username: true,
                fullname: true
            },
            where: {
                id: decoded.id
            }
        })

        if(!admin){
            return res.status(401).json({message: 'Admin not found'});
        }

        req.userId = admin.id;
        req.user = admin;
        next();
        
    } catch (error) {
        console.error("Error in protectRoutes middleware:", error);
        res.status(401).json({ message: "Unauthorized - Invalid token" });
    }
}

// Middleware for user authentication
export const protectUserRoutes = async (req, res, next) => {
    try {
        const token = req.cookies.jwt;

        if(!token){
            console.warn("Auth failed: No JWT token in cookies. Cookies:", Object.keys(req.cookies));
            return res.status(401).json({message: 'Unauthorized - No token provided'});
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if(!decoded.id){
            console.warn("Auth failed: Invalid token structure");
            return res.status(401).json({message: 'Invalid Token'});
        }

        const user = await prisma.user.findUnique({
            select: {
                id: true,
                username: true,
                fullname: true
            },
            where: {
                id: decoded.id
            }
        })

        if(!user){
            console.warn("Auth failed: User not found for ID:", decoded.id);
            return res.status(401).json({message: 'User not found'});
        }

        req.userId = user.id;
        req.user = user;
        next();
        
    } catch (error) {
        console.error("Error in protectUserRoutes middleware:", error.message);
        res.status(401).json({ message: "Unauthorized - Invalid token" });
    }
}

// Combined middleware for endpoints accessible by both admin and user
export const protectAdminOrUser = async (req, res, next) => {
    try {
        const token = req.cookies.jwt;

        if(!token){
            return res.status(401).json({message: 'Unauthorized - No token provided'});
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if(!decoded.id){
            return res.status(401).json({message: 'Invalid Token'});
        }

        // Try to find admin first
        const admin = await prisma.admin.findUnique({
            select: {
                id: true,
                username: true
            },
            where: {
                id: decoded.id
            }
        })

        if(admin){
            req.userId = admin.id;
            req.user = admin;
            return next();
        }

        // Try to find user
        const user = await prisma.user.findUnique({
            select: {
                id: true,
                username: true,
                fullname: true
            },
            where: {
                id: decoded.id
            }
        })

        if(user){
            req.userId = user.id;
            req.user = user;
            return next();
        }

        return res.status(401).json({message: 'User or admin not found'});
        
    } catch (error) {
        console.error("Error in protectAdminOrUser middleware:", error);
        res.status(401).json({ message: "Unauthorized - Invalid token" });
    }
}