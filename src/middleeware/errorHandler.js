import multer from "multer";

export const errorHandler = (err, req, res, next) => {
    if (res.headersSent) return next(err);

    if (err instanceof multer.MulterError) {
        const error = err.code === 'LIMIT_FILE_SIZE'
            ? 'Ukuran gambar maksimal 4MB'
            : 'Upload gambar tidak valid';
        return res.status(400).json({ error });
    }

    const status = err.status || (err.name === 'ValidationError' ? 400 : 500);
    if (status >= 500) console.error(err);

    const fallback = status >= 500 ? 'Terjadi kesalahan server' : 'Permintaan tidak valid';
    res.status(status).json({ error: err.expose === true && err.publicMessage ? err.publicMessage : fallback });
}
