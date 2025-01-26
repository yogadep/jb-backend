import { body, check, validationResult } from "express-validator";

export const createProductValidation = [
    body('name')
        .exists({ checkFalsy: true })
        .withMessage('Nama produk wajib diisi')
        .isString()
        .withMessage('Nama produk harus berupa string'),

    body('category')
        .exists({ checkFalsy: true })
        .withMessage('Kategori produk wajib diisi')
        .isIn([
            'wedding',
            'prewededding',
            'graduation',
            'other',
            'studio',
            'maternity',
            'product'
         ])
        .withMessage('Kategori hanya boleh: wedding, pre wededding, graduation, other, studio, maternity, product'),

    body('description')
        .exists({ checkFalsy: true })
        .withMessage('Deskripsi produk wajib diisi')
        .isString()
        .withMessage('Deskripsi produk harus berupa string'),

    check('image')
        .custom((value, { req }) => {
            if (!req.file) {
                throw new Error('Silahkan upload gambar terlebih dulu');
            }

            const allowedExtensions = ['image/jpeg', 'image/png'];
            if (!allowedExtensions.includes(req.file.mimetype)) {
                throw new Error('Hanya file JPG atau PNG yang diperbolehkan');
            }
            return true;
        })
];

export const updateProductValidation = [
    body('name')
        .optional()
        .isString()
        .withMessage('Nama produk harus berupa string'),

    body('category')
        .optional()
        .isString()
        .withMessage('Kategori produk harus berupa string'),

    body('description')
        .optional()
        .isString()
        .withMessage('Deskripsi produk harus berupa string'),

    check('image')
        .custom((value, { req }) => {
            if (!req.file) {
                return true; // Jika tidak ada file, tidak ada error
            }

            const allowedExtensions = ['image/jpeg', 'image/png'];
            if (!allowedExtensions.includes(req.file.mimetype)) {
                throw new Error('Hanya file JPG atau PNG yang diperbolehkan');
            }
            return true;
        })
];


export const result = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ error: errors.array() });
    }
    next();
};