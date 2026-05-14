import { prisma } from "../../config/db.js";
import bcrypt from 'bcryptjs';
import { generateToken } from "../../config/generateToken.js";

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
        const {fullname, username, password, confirmPassword} = req.body;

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
                fullname,
                username,
                password: hashedPassword
            }
        });

        res.status(201).json({
            message: "User registered successfully",
            userId: newUser.id,
            username: newUser.username,
            fullname: newUser.fullname
        });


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

        generateToken(user.id, res, 'user_jwt');

        res.status(200).json({
          message: "Login successful",
          user: {
            id: user.id,
            username: user.username,
            fullname: user.fullname,
          },
        });
        
    } catch (error) {
        console.error('Error in loginUser controller:', error);
        res.status(500).json({error: 'Internal server error'});
    }
}

export const logoutUser = (req, res) => {
    try {
        res.clearCookie('user_jwt', '', {maxAge: 0, httpOnly: true, secure: process.env.NODE_ENV !== 'development', sameSite: 'lax', path: '/'});
        res.clearCookie('jwt', '', {maxAge: 0, httpOnly: true, secure: process.env.NODE_ENV !== 'development', sameSite: 'lax', path: '/'});
        res.status(200).json({message: "Logout successful"});
        
    } catch (error) {
        console.error('Error in logoutUser controller:', error);
        res.status(500).json({error: 'Internal server error'});
    }
}

export const checkAuth = async (req, res) => {
    try {
        // If protectAdminOrUser ran, it has already populated req.user
        if (!req.user) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        res.status(200).json({
            message: 'Authenticated',
            user: req.user,
        });
    } catch (error) {
        console.error('Error in checkAuth controller:', error);
        res.status(500).json({error: 'Internal server error'});
    }
}