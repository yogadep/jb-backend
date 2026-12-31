import { mongoose, Schema } from "mongoose";
import { hashPassword } from "./hashPassword.js";

const adminSchema = new Schema(
    {
        name: { type: String, required: true },
        email: { type: String, required: true },
        password: { type: String, required: true },
    },
    { timestamps: true }
);

adminSchema.plugin(hashPassword);

const Admin = mongoose.model('admins', adminSchema);
export default Admin;
