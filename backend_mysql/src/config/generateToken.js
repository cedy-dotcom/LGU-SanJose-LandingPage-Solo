import jwt from 'jsonwebtoken';

export const generateToken = (id, res, cookieName = 'jwt') => {
    const token = jwt.sign({id}, process.env.JWT_SECRET, {expiresIn: '24h'});

    res.cookie(cookieName, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV !== 'development',
        sameSite: 'lax',
        path: '/',
        maxAge: 24 * 60 * 60 * 1000,
    });

    return token;
}