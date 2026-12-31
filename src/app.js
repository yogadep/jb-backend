import express from 'express';
import cors from 'cors';
import adminRouter from './routes/adminRoutes.js';
import userRouter from './routes/userRoutes.js';
import loginRouter from './routes/loginRoutes.js';
import postRouter from './routes/postRoutes.js';
import productRouter from './routes/productRoutes.js';
import { connect } from './library/db.js';
import { dbReady } from './middleeware/dbReady.js';
import { errorHandler } from './middleeware/errorHandler.js';
import logoutRouter from './routes/logoutRouter.js';
import path from 'path';

const app = express();
const port = process.env.PORT || 3000;
const isDevelopment = process.env.NODE_ENV === 'development';

app.disable('x-powered-by');

//  untuk dapat mengakses file gambar dari folder uploads
app.use('/uploads', express.static(path.join(path.resolve(), 'src/uploads')));

app.use(cors({
  // Saat development, port Vite bisa berubah kalau 5173 sedang dipakai
  origin: isDevelopment ? /^http:\/\/(localhost|127\.0\.0\.1):\d+$/ : process.env.BASE_URL,
  credentials: true,
  maxAge: 86400,
}));

// Default-nya tidak disimpan di mana pun. Data publik mengaturnya sendiri lewat sendPublic.
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.json({ status: 'API is running' });
});

app.use('/logout', logoutRouter);

app.use(dbReady);
app.use('/admin', adminRouter)
app.use('/user', userRouter)
app.use('/auth', loginRouter)
app.use('/posts', postRouter)
app.use('/product', productRouter)

app.use((req, res) => res.status(404).json({ error: 'Alamat tidak ditemukan' }));
app.use(errorHandler)

// Export untuk Vercel
export default app

// Di Vercel, mulai menyambung saat server bangun supaya permintaan pertama tidak menunggu dari nol
if (!isDevelopment) {
  connect().catch((err) => console.error('DB Connection Error:', err.message));
}

// Server start hanya jika bukan di Vercel
if (isDevelopment) {
  connect()
    .then(() => app.listen(port, () => console.log(`app listen on port: ${port}`)))
    .catch((error) => console.log(`Gagal terhubung ke server: ${error.message}`));
}
