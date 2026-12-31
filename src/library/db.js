import mongoose from "mongoose";
import dotenv from "dotenv"

dotenv.config()

let pending = null;

// Satu koneksi dipakai bersama. Permintaan yang datang bersamaan menunggu
// percobaan yang sama, dan kalau gagal, permintaan berikutnya mencoba lagi.
export const connect = async () => {
    if (mongoose.connection.readyState === 1) return;
    if (!pending) {
        pending = mongoose
            .connect(process.env.DATABASE_URL, { maxPoolSize: 5, serverSelectionTimeoutMS: 8000 })
            .finally(() => { pending = null; });
    }
    await pending;
}
