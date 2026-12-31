import bcrypt from "bcrypt";

// Dipakai model admin dan user: password selalu di-hash saat disimpan,
// dan tidak pernah ikut keluar saat dokumen diubah menjadi JSON.
export const hashPassword = (schema) => {
    schema.pre('save', async function () {
        if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 10);
    });

    schema.pre('findOneAndUpdate', async function () {
        const update = this.getUpdate();
        const fields = update.$set?.password ? update.$set : update;
        if (fields.password) fields.password = await bcrypt.hash(fields.password, 10);
    });

    schema.set('toJSON', {
        transform: (doc, ret) => {
            delete ret.password;
            return ret;
        },
    });
}
