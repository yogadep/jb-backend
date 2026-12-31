import { mongoose, Schema } from "mongoose";
import { hashPassword } from "./hashPassword.js";

const userSchema = new Schema(
    {
        name: { type: String, required: true },
        email: { type: String, required: true },
        password: { type: String, required: true },
    },
    { timestamps: true }
);

userSchema.plugin(hashPassword);

const User = mongoose.model('users', userSchema);
export default User;
