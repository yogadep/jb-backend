import { connect } from "../library/db.js";

export const dbReady = async (req, res, next) => {
    try {
        await connect();
    } catch (error) {
        console.error('Gagal terhubung ke database:', error.message);
        return res.status(503).json({ error: 'Database sedang tidak bisa dihubungi. Coba lagi sebentar.' });
    }
    next();
}
