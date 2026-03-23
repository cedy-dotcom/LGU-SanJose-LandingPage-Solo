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
        next();
        
    } catch (error) {
        console.error("Error in protectRoutes middleware:", error);
        res.status(401).json({ message: "Unauthorized - Invalid token" });
    }
}