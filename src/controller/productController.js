import Product, { CATEGORIES } from "../model/product.js";
import { pick, sendPublic, wrap } from "../library/http.js";

const FIELDS = ['name', 'category', 'description'];

export const getAllProducts = wrap(async (req, res) => {
    const products = await Product.find().sort({ createdAt: -1 }).lean();
    return sendPublic(res, { products });
});

// Get Produk berdasarkan kategori
export const getProductsByCategory = wrap(async (req, res) => {
    const category = req.params.category.toLowerCase();
    if (!CATEGORIES.includes(category)) {
        return res.status(400).json({ error: 'Kategori tidak valid' });
    }
    const products = await Product.find({ category }).sort({ createdAt: -1 }).lean();
    return sendPublic(res, { products });
});

export const getProduct = wrap(async (req, res) => {
    const product = await Product.findById(req.params.id).lean();
    if (!product) return res.status(404).json({ error: 'Produk tidak ditemukan' });
    return sendPublic(res, { product });
});

export const createProduct = wrap(async (req, res) => {
    const product = await Product.create({ ...pick(req.body, FIELDS), image: req.file.path });
    return res.status(201).json({ message: "Produk berhasil ditambahkan", product });
});

export const updateProduct = wrap(async (req, res) => {
    const data = pick(req.body, FIELDS);
    if (req.file) data.image = req.file.path;

    const product = await Product.findByIdAndUpdate(req.params.id, { $set: data }, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ error: 'Produk tidak ditemukan' });
    return res.status(200).json({ message: "Produk berhasil diperbarui", product });
});

export const deleteProduct = wrap(async (req, res) => {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ error: 'Produk tidak ditemukan' });
    return res.status(200).json({ message: "Produk berhasil dihapus" });
});
