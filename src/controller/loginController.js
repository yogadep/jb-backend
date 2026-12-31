import Jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import User from "../model/user.js";
import Admin from "../model/admin.js";
import { wrap } from "../library/http.js";

const ROLES = [['admin', Admin], ['user', User]];

export const login = wrap(async (req, res) => {
    const { email, password } = req.body;

    // Harus teks. Objek seperti {"$gt": ""} akan dibaca MongoDB sebagai query.
    if (typeof email !== 'string' || typeof password !== 'string') {
        return res.status(400).json({ error: "Email dan password wajib diisi" });
    }

    for (const [role, Model] of ROLES) {
        const account = await Model.findOne({ email });
        if (!account || !(await bcrypt.compare(password, account.password))) continue;

        const token = Jwt.sign(
            { userId: account._id, email: account.email, role },
            process.env.secret,
            { expiresIn: '1h' }
        );
        return res.status(200).json({ message: "berhasil login", [role]: account, token });
    }

    return res.status(400).json({ error: "Email atau password salah" });
});
