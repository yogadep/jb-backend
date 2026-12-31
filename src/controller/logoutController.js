// Token tidak disimpan di server, jadi logout cukup dengan membuang token di browser.
// Endpoint ini tetap ada supaya klien lama tidak mendapat error.
export const logout = (req, res) => res.status(200).json({ message: "Berhasil logout" });
