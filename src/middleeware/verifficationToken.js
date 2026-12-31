import jwt from "jsonwebtoken";

export const verifyToken = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ error: 'Token tidak ditemukan' });
    }
    try {
        req.user = jwt.verify(token, process.env.secret);
    } catch {
        return res.status(401).json({ error: 'Token tidak valid atau kedaluwarsa' });
    }
    next();
}
