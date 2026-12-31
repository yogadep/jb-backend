// Meneruskan error dari controller async ke errorHandler.
// Tanpa ini, promise yang gagal di Express 4 bisa mematikan proses server.
export const wrap = (handler) => (req, res, next) =>
    Promise.resolve(handler(req, res, next)).catch(next);

// Untuk data yang sama bagi semua pengunjung. CDN Vercel menyimpannya 60 detik,
// lalu tetap menjawab dari simpanan sambil mengambil versi baru di belakang.
// Aturannya ditaruh di header khusus Vercel karena browser juga mematuhi
// stale-while-revalidate, dan admin jadi melihat data lama setelah menyimpan.
export const sendPublic = (res, data) => {
    if (!res.req.headers.authorization) {
        res.set({
            'Cache-Control': 'public, max-age=0, must-revalidate',
            'Vercel-CDN-Cache-Control': 'max-age=60, stale-while-revalidate=86400',
        });
    }
    return res.status(200).json(data);
}

// Hanya ambil kolom yang benar-benar dikirim.
export const pick = (source, keys) =>
    Object.fromEntries(keys.filter((k) => source[k] !== undefined).map((k) => [k, source[k]]));
