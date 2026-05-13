import jwt from 'jsonwebtoken';

export const COOKIE_OPTIONS = {
    httpOnly: true,
    secure: process.env.NODE_ENV !== 'development',
    sameSite: 'strict',
    maxAge: 24 * 60 * 60 * 1000,
};

export const generateToken = (id, res) => {
    const token = jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '24h' });

    res.cookie('jwt', token, COOKIE_OPTIONS);

    return token;
};

export const clearToken = (res) => {
    res.clearCookie('jwt', COOKIE_OPTIONS);
};