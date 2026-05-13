import { prisma } from "../../config/db.js";
import bcrypt from 'bcryptjs';
import { generateToken, clearToken } from "../../config/generateToken.js";

export const checkUsername = async (req, res) => {
  try {
    const { username } = req.query;

    if (!username || username.length < 3) {
      return res.status(400).json({ error: 'Username must be at least 3 characters' });
    }

    const existingUser = await prisma.user.findUnique({
      where: { username },
    });

    if (existingUser) {
      return res.status(200).json({ available: false, message: 'Username already taken' });
    }

    res.status(200).json({ available: true, message: 'Username available' });
  } catch (error) {
    console.log('Error in checkUsername controller:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const registerUser = async (req, res) => {
    try {
        const {fullName, username, password, confirmPassword} = req.body;

        if (!fullName || fullName.trim().length < 2) {
            return res.status(400).json({ message: 'Full Name is required' });
        }

        if (!password || password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters' });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({ message: 'Passwords do not match' });
        }

        const existingUser = await prisma.user.findUnique({
            where: {
                username: username
            }
        });

        if(existingUser) {
            return res.status(400).json({message: "Username already exists"});
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await prisma.user.create({
            data: {
                fullName: fullName.trim(),
                username,
                password: hashedPassword
            }
        });

        res.status(201).json({ message: "User registered successfully", user: { id: newUser.id, fullName: newUser.fullName, username: newUser.username, role: 'user' } });


    } catch (error) {
        console.error('Error in registerUser controller:', error);
        res.status(500).json({error: 'Internal server error'});
    }
}

export const loginUser = async (req, res) => {
    try {
        const {username, password} = req.body;
        const user = await prisma.user.findUnique({
            where: {
                username: username
            }
        });

        if(!user) {
            return res.status(400).json({message: "Invalid username or password"});
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if(!isPasswordValid) {
            return res.status(400).json({message: "Invalid username or password"});
        }

        generateToken(user.id, res);

        res.status(200).json({ message: "Login successful", user: { id: user.id, fullName: user.fullName, username: user.username, role: 'user' } });
        
    } catch (error) {
        console.error('Error in loginUser controller:', error);
        res.status(500).json({error: 'Internal server error'});
    }
}

export const logoutUser = (req, res) => {
    try {

        clearToken(res);
        res.status(200).json({ message: "Logout successful" });
        
    } catch (error) {
        console.error('Error in logoutUser controller:', error);
        res.status(500).json({error: 'Internal server error'});
    }
}

export const checkAuth = async (req, res) => {
    try {
        if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
        // `protectUserRoutes` populates req.user
        const user = await prisma.user.findUnique({
            where: { id: req.userId },
            select: { id: true, fullName: true, username: true }
        });
        res.status(200).json({ authenticated: true, user: { ...user, role: 'user' } });
    } catch (error) {
        console.error('Error in checkAuth controller:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
}