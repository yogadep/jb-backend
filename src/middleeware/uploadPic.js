import { v2 as cloudinary } from 'cloudinary';
import multer from 'multer';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import dotenv from 'dotenv';

dotenv.config();

// Konfigurasi Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// Konfigurasi storage untuk Cloudinary
const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'posts', // Nama folder di Cloudinary
        allowed_formats: ['jpg', 'jpeg', 'png'],
    }
});

export const upload = multer({
    storage,
    // Vercel menolak permintaan di atas 4,5MB, jadi batasnya sedikit di bawah itu.
    limits: { fileSize: 4 * 1024 * 1024, files: 1 },
    // Dicek di sini supaya file yang salah tidak sempat terkirim ke Cloudinary.
    fileFilter: (req, file, cb) => {
        if (['image/jpeg', 'image/png'].includes(file.mimetype)) return cb(null, true);
        cb(Object.assign(new Error('Tipe file salah'), {
            status: 400,
            expose: true,
            publicMessage: 'Hanya file JPG atau PNG yang diperbolehkan',
        }));
    },
});
