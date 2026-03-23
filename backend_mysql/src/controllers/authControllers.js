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

        generateToken(admin.id, res);

        res.status(200).json({id: admin.id, username: admin.username, message: "Login Successfully"});
        
    } catch (error) {
        console.log('Error in login controller', error);
        res.status(500).json({ error: 'Internal server error' });
    }
}

export const logout = async(_, res) => {

    try {
        res.cookie('jwt', "", {maxAge: 0});
        res.status(200).json({message: "Logout Successfully"})
    } catch (error) {
        console.log('Error in logout controller', error);
        res.status(500).json({ error: 'Internal server error' });
    }

}

export const checkAuth = async (req, res) => {
    res.status(200).json({message: "Hello", id: req.id});
}