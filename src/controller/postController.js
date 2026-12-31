import Post from "../model/post.js";
import { pick, sendPublic, wrap } from "../library/http.js";

const FIELDS = ['title', 'content'];

export const getAllPosts = wrap(async (req, res) => {
    const posts = await Post.find().sort({ createdAt: -1 }).populate('createdBy', 'name').lean();
    return sendPublic(res, { posts });
});

export const getPost = wrap(async (req, res) => {
    const post = await Post.findById(req.params.id).populate('createdBy', 'name').lean();
    if (!post) return res.status(404).json({ error: 'Postingan tidak ditemukan' });
    return sendPublic(res, { post });
});

export const createPost = wrap(async (req, res) => {
    const post = await Post.create({
        ...pick(req.body, FIELDS),
        image: req.file.path,
        createdBy: req.user.userId,
    });
    return res.status(201).json({ post });
});

export const updatePost = wrap(async (req, res) => {
    const data = pick(req.body, FIELDS);
    if (req.file) data.image = req.file.path;

    const post = await Post.findByIdAndUpdate(req.params.id, { $set: data }, { new: true, runValidators: true });
    if (!post) return res.status(404).json({ error: 'Postingan tidak ditemukan' });
    return res.status(200).json({ post });
});

export const deletePost = wrap(async (req, res) => {
    const post = await Post.findByIdAndDelete(req.params.id);
    if (!post) return res.status(404).json({ error: 'Postingan tidak ditemukan' });
    return res.status(200).json({ message: "Berhasil menghapus konten" });
});
