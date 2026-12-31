import mongoose from "mongoose";

export const checkId = (req, res, next, id) => {
    if (!mongoose.isObjectIdOrHexString(id)) {
        return res.status(400).json({ error: 'ID tidak valid' });
    }
    next();
}
