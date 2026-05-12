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
                username: true
            },
            where: {
                id: decoded.id
            }
        })

        if(!admin){
            return res.status(401).json({message: 'Admin not found'});
        }

        req.id = admin.id;
        req.user = { ...admin, role: 'admin' };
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
            return res.status(401).json({message: 'Unauthorized - No token provided'});
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if(!decoded.id){
            return res.status(401).json({message: 'Invalid Token'});
        }

        const user = await prisma.user.findUnique({
            select: {
                id: true,
                username: true
            },
            where: {
                id: decoded.id
            }
        })

        if(!user){
            return res.status(401).json({message: 'User not found'});
        }

        req.id = user.id;
        req.user = { ...user, role: 'user' };
        next();
        
    } catch (error) {
        console.error("Error in protectUserRoutes middleware:", error);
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
            req.id = admin.id;
            req.user = { ...admin, role: 'admin' };
            return next();
        }

        // Try to find user
        const user = await prisma.user.findUnique({
            select: {
                id: true,
                username: true
            },
            where: {
                id: decoded.id
            }
        })

        if(user){
            req.id = user.id;
            req.user = { ...user, role: 'user' };
            return next();
        }

        return res.status(401).json({message: 'User or admin not found'});
        
    } catch (error) {
        console.error("Error in protectAdminOrUser middleware:", error);
        res.status(401).json({ message: "Unauthorized - Invalid token" });
    }
}