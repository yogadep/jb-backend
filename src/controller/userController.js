import User from "../model/user.js";
import { pick, wrap } from "../library/http.js";

const FIELDS = ['name', 'email', 'password'];

const emailTaken = (email, exceptId) =>
    User.exists({ email, ...(exceptId ? { _id: { $ne: exceptId } } : {}) });

export const getUsers = wrap(async (req, res) => {
    const users = await User.find().select('-password').lean();
    return res.status(200).json({ users });
});

export const getUser = wrap(async (req, res) => {
    const user = await User.findById(req.params.id).select('-password').lean();
    if (!user) return res.status(404).json({ error: 'User tidak ditemukan' });
    return res.status(200).json({ user });
});

export const createUser = wrap(async (req, res) => {
    const data = pick(req.body, FIELDS);
    if (await emailTaken(data.email)) {
        return res.status(409).json({ error: 'Email sudah terdaftar' });
    }
    return res.status(201).json(await new User(data).save());
});

export const updateUser = wrap(async (req, res) => {
    const { id } = req.params;
    const data = pick(req.body, FIELDS);
    if (data.email && await emailTaken(data.email, id)) {
        return res.status(409).json({ error: 'Email sudah terdaftar' });
    }
    const user = await User.findOneAndUpdate({ _id: id }, data, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ error: 'User tidak ditemukan' });
    return res.status(200).json(user);
});

export const deleteUser = wrap(async (req, res) => {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ error: 'User tidak ditemukan' });
    return res.status(200).json({ message: 'Berhasil menghapus data' });
});
