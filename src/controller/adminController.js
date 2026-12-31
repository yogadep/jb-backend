import Admin from "../model/admin.js";
import { pick, wrap } from "../library/http.js";

const FIELDS = ['name', 'email', 'password'];

const emailTaken = (email, exceptId) =>
    Admin.exists({ email, ...(exceptId ? { _id: { $ne: exceptId } } : {}) });

export const getAdmins = wrap(async (req, res) => {
    const admins = await Admin.find().select('-password').lean();
    return res.status(200).json({ admins });
});

export const getAdmin = wrap(async (req, res) => {
    const admin = await Admin.findById(req.params.id).select('-password').lean();
    if (!admin) return res.status(404).json({ error: 'Admin tidak ditemukan' });
    return res.status(200).json({ admin });
});

export const createAdmin = wrap(async (req, res) => {
    const data = pick(req.body, FIELDS);
    if (await emailTaken(data.email)) {
        return res.status(409).json({ error: 'Email sudah terdaftar' });
    }
    return res.status(201).json(await new Admin(data).save());
});

export const updateAdmin = wrap(async (req, res) => {
    const { id } = req.params;
    const data = pick(req.body, FIELDS);
    if (data.email && await emailTaken(data.email, id)) {
        return res.status(409).json({ error: 'Email sudah terdaftar' });
    }
    const admin = await Admin.findOneAndUpdate({ _id: id }, data, { new: true, runValidators: true });
    if (!admin) return res.status(404).json({ error: 'Admin tidak ditemukan' });
    return res.status(200).json(admin);
});

export const deleteAdmin = wrap(async (req, res) => {
    // Membuat admin sekarang butuh login admin, jadi admin terakhir harus tetap ada.
    if (await Admin.countDocuments() <= 1) {
        return res.status(400).json({ error: 'Admin terakhir tidak bisa dihapus' });
    }
    const admin = await Admin.findByIdAndDelete(req.params.id);
    if (!admin) return res.status(404).json({ error: 'Admin tidak ditemukan' });
    return res.status(200).json({ message: 'Berhasil menghapus data' });
});
