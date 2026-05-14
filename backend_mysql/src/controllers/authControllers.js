import { prisma } from "../config/db.js";
import bcrypt from "bcryptjs";
import { generateToken } from "../config/generateToken.js";

export const login = async (req, res) => {

    const {username, password} = req.body;

    if(!username || !password) return res.status(400).json({error: 'Username and password are required'});

    try {

        const admin = await prisma.admin.findUnique({
            where: {username}
        });

        if(!admin) return res.status(401).json({error: 'Invalid Credentials'});

        const isPasswordValid = await bcrypt.compare(password, admin.password);

        if(!isPasswordValid){
            return res.status(401).json({error: 'Invalid Credentials'});
        }

        generateToken(admin.id, res, 'admin_jwt');

        res.status(200).json({id: admin.id, username: admin.username, message: "Login Successfully"});
        
    } catch (error) {
        console.log('Error in login controller', error);
        res.status(500).json({ error: 'Internal server error' });
    }
}

export const logout = async(_, res) => {

    try {
        res.clearCookie('admin_jwt', '', {maxAge: 0, httpOnly: true, secure: process.env.NODE_ENV !== 'development', sameSite: 'lax', path: '/'});
        res.clearCookie('jwt', '', {maxAge: 0, httpOnly: true, secure: process.env.NODE_ENV !== 'development', sameSite: 'lax', path: '/'});
        res.status(200).json({message: "Logout Successfully"})
    } catch (error) {
        console.log('Error in logout controller', error);
        res.status(500).json({ error: 'Internal server error' });
    }

}

export const checkAuth = async (req, res) => {
    try {
        const userId = req.userId;

        if(!userId) {
            return res.status(401).json({message: "Unauthorized"});
        }

        const admin = await prisma.admin.findUnique({
            where: { id: userId },
            select: {
                id: true,
                username: true,
            }
        });

        if(!admin) {
            return res.status(401).json({message: "Admin not found"});
        }

        res.status(200).json({
            message: "Authenticated",
            user: admin
        });
    } catch (error) {
        console.error('Error in checkAuth controller:', error);
        res.status(500).json({error: 'Internal server error'});
    }
}