// Jalankan dengan MongoDB lokal yang boleh dikosongkan:
//   TEST_DATABASE_URL=mongodb://127.0.0.1:27017/jibo_test npm test
// Tes ini MENGHAPUS isi database, jadi hanya mau jalan di localhost.
import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

const url = process.env.TEST_DATABASE_URL || '';
if (!/^mongodb:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/\w*test\w*$/.test(url)) {
    throw new Error('Set TEST_DATABASE_URL ke MongoDB lokal, misalnya mongodb://127.0.0.1:27017/jibo_test');
}

const ORIGIN = 'https://www.jibounlimited.com';
Object.assign(process.env, {
    DATABASE_URL: url,
    NODE_ENV: 'production',
    BASE_URL: ORIGIN,
    secret: 'test-secret',
    // Jangan sampai tes menyentuh akun Cloudinary asli
    CLOUDINARY_CLOUD_NAME: 'test',
    CLOUDINARY_API_KEY: 'test',
    CLOUDINARY_API_SECRET: 'test',
});

const { default: app } = await import('../src/app.js');
const { default: mongoose } = await import('mongoose');
const { default: jwt } = await import('jsonwebtoken');
const { default: Admin } = await import('../src/model/admin.js');
const { default: User } = await import('../src/model/user.js');
const { default: Product } = await import('../src/model/product.js');
const { default: Post } = await import('../src/model/post.js');

let server, base, admin, adminToken, userToken;

const call = async (path, { method = 'GET', body, token, headers = {} } = {}) => {
    const isForm = body instanceof FormData;
    const res = await fetch(base + path, {
        method,
        headers: {
            ...(body && !isForm ? { 'content-type': 'application/json' } : {}),
            ...(token ? { authorization: `Bearer ${token}` } : {}),
            ...headers,
        },
        body: body && !isForm ? JSON.stringify(body) : body,
        signal: AbortSignal.timeout(8000),
    });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch { /* bukan JSON */ }
    return { status: res.status, json, text, headers: res.headers };
};

const product = (over = {}) => ({ name: 'Foto', category: 'wedding', description: 'Foto', image: 'https://x/y.jpg', ...over });

before(async () => {
    server = app.listen(0);
    await new Promise((r) => server.once('listening', r));
    base = `http://127.0.0.1:${server.address().port}`;
    if (mongoose.connection.readyState !== 1) await mongoose.connect(url);
});

beforeEach(async () => {
    await Promise.all([Admin, User, Product, Post].map((m) => m.deleteMany({})));
    admin = await new Admin({ name: 'Boss', email: 'boss@jibo.test', password: 'rahasia1' }).save();
    const user = await new User({ name: 'Tamu', email: 'tamu@jibo.test', password: 'rahasia2' }).save();
    adminToken = jwt.sign({ userId: admin._id, email: admin.email, role: 'admin' }, 'test-secret', { expiresIn: '1h' });
    userToken = jwt.sign({ userId: user._id, email: user.email, role: 'user' }, 'test-secret', { expiresIn: '1h' });
});

after(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
    server.closeAllConnections();
    server.close();
});

// ---------- akses ----------
test('data admin dan user hanya bisa dibuka admin', async () => {
    for (const path of ['/admin', `/admin/${admin._id}`, '/user']) {
        assert.equal((await call(path)).status, 401, `${path} tanpa token`);
        assert.equal((await call(path, { token: userToken })).status, 403, `${path} token user`);
        assert.equal((await call(path, { token: adminToken })).status, 200, `${path} token admin`);
    }
});

test('orang luar tidak bisa membuat atau menghapus admin', async () => {
    const body = { name: 'Maling', email: 'm@x.test', password: 'maling1' };
    assert.equal((await call('/admin', { method: 'POST', body })).status, 401);
    assert.equal((await call(`/admin/${admin._id}`, { method: 'DELETE' })).status, 401);
    assert.equal(await Admin.countDocuments(), 1);
});

test('admin bisa menambah admin, email kembar ditolak', async () => {
    const body = { name: 'Dua', email: 'dua@jibo.test', password: 'rahasia3' };
    assert.equal((await call('/admin', { method: 'POST', body, token: adminToken })).status, 201);
    assert.equal((await call('/admin', { method: 'POST', body, token: adminToken })).status, 409);
});

test('admin terakhir tidak bisa dihapus', async () => {
    assert.equal((await call(`/admin/${admin._id}`, { method: 'DELETE', token: adminToken })).status, 400);
    assert.equal(await Admin.countDocuments(), 1);
});

test('token rusak ditolak 401 sekali saja', async () => {
    assert.equal((await call('/admin', { token: 'ngawur' })).status, 401);
});

// ---------- login ----------
test('login berhasil tanpa mengirim hash password', async () => {
    const res = await call('/auth', { method: 'POST', body: { email: 'boss@jibo.test', password: 'rahasia1' } });
    assert.equal(res.status, 200);
    assert.equal(res.json.admin.name, 'Boss');
    assert.ok(res.json.token);
    assert.ok(!res.text.includes('$2b$'), 'hash password ikut terkirim');
    assert.equal(jwt.verify(res.json.token, 'test-secret').role, 'admin');
});

test('daftar admin dan user tidak memuat hash password', async () => {
    for (const path of ['/admin', '/user']) {
        const res = await call(path, { token: adminToken });
        assert.ok(!res.text.includes('$2b$'), path);
    }
});

test('login salah password, dan email berupa operator query ditolak', async () => {
    assert.equal((await call('/auth', { method: 'POST', body: { email: 'boss@jibo.test', password: 'salah' } })).status, 400);
    assert.equal((await call('/auth', { method: 'POST', body: { email: { $gt: '' }, password: 'rahasia1' } })).status, 400);
    assert.equal((await call('/auth', { method: 'POST', body: {} })).status, 400);
});

test('ganti password berlaku untuk login berikutnya, ganti nama tidak merusak password', async () => {
    const put = (body) => call(`/admin/${admin._id}`, { method: 'PUT', body, token: adminToken });
    const login = (password) => call('/auth', { method: 'POST', body: { email: 'boss@jibo.test', password } });
    assert.equal((await put({ name: 'Bos Baru' })).json.name, 'Bos Baru');
    assert.equal((await login('rahasia1')).status, 200);
    assert.equal((await put({ password: 'barubanget' })).status, 200);
    assert.equal((await login('rahasia1')).status, 400);
    assert.equal((await login('barubanget')).status, 200);
});

test('logout berhasil', async () => {
    assert.equal((await call('/logout', { method: 'POST', token: adminToken })).status, 200);
});

test('daftar user: data salah dijawab 400, data benar 201', async () => {
    assert.equal((await call('/user', { method: 'POST', body: { name: 'A', email: 'bukan-email', password: '1' } })).status, 400);
    const ok = await call('/user', { method: 'POST', body: { name: 'A', email: 'a@jibo.test', password: 'rahasia9' } });
    assert.equal(ok.status, 201);
    assert.ok(!ok.text.includes('$2b$'));
});

// ---------- produk & post ----------
test('produk terbaru muncul lebih dulu', async () => {
    await Product.create(product({ name: 'lama' }));
    await new Promise((r) => setTimeout(r, 5));
    await Product.create(product({ name: 'baru' }));
    assert.deepEqual((await call('/product')).json.products.map((p) => p.name), ['baru', 'lama']);
});

test('satu produk bisa diambil lewat ID', async () => {
    const p = await Product.create(product({ name: 'satu' }));
    const res = await call(`/product/${p._id}`);
    assert.equal(res.status, 200);
    assert.equal(res.json.product.name, 'satu');
    assert.equal((await call('/product/65f0c0c0c0c0c0c0c0c0c0c0')).status, 404);
});

test('produk per kategori: ada, kosong, dan kategori ngawur', async () => {
    await Product.create(product());
    assert.equal((await call('/product/wedding')).json.products.length, 1);
    const empty = await call('/product/studio');
    assert.equal(empty.status, 200);
    assert.deepEqual(empty.json.products, []);
    assert.equal((await call('/product/ngawur')).status, 400);
});

test('post: ID ngawur dan ID tidak ada tidak menjatuhkan server', async () => {
    assert.equal((await call('/posts/ngawur')).status, 400);
    assert.equal((await call('/posts/65f0c0c0c0c0c0c0c0c0c0c0')).status, 404);
    assert.equal((await call('/')).status, 200);
});

test('post terbaru lebih dulu, lengkap dengan nama penulis', async () => {
    await Post.create({ title: 'satu', content: 'isi satu', image: 'x', createdBy: admin._id });
    await new Promise((r) => setTimeout(r, 5));
    await Post.create({ title: 'dua', content: 'isi dua', image: 'x', createdBy: admin._id });
    const { json } = await call('/posts');
    assert.deepEqual(json.posts.map((p) => p.title), ['dua', 'satu']);
    assert.equal(json.posts[0].createdBy.name, 'Boss');
});

test('upload tanpa gambar atau dengan file bukan gambar ditolak 400', async () => {
    const form = new FormData();
    form.append('title', 'Judul');
    form.append('content', 'Isi post');
    assert.equal((await call('/posts', { method: 'POST', body: form, token: adminToken })).status, 400);
    form.append('image', new Blob(['bukan gambar'], { type: 'text/plain' }), 'a.txt');
    assert.equal((await call('/posts', { method: 'POST', body: form, token: adminToken })).status, 400);
    assert.equal((await call('/')).status, 200);
});

test('edit post dengan judul panjang diterima', async () => {
    const post = await Post.create({ title: 'awal', content: 'isi awal', image: 'x', createdBy: admin._id });
    const form = new FormData();
    form.append('title', 'Dokumentasi pernikahan adat Jawa di Magelang');
    form.append('content', 'Isi baru');
    const res = await call(`/posts/${post._id}`, { method: 'PUT', body: form, token: adminToken });
    assert.equal(res.status, 200);
    assert.equal((await Post.findById(post._id)).title, 'Dokumentasi pernikahan adat Jawa di Magelang');
});

test('edit produk ke kategori yang tidak ada ditolak', async () => {
    const p = await Product.create(product());
    const form = new FormData();
    form.append('category', 'ngawur');
    assert.equal((await call(`/product/${p._id}`, { method: 'PUT', body: form, token: adminToken })).status, 400);
});

// ---------- kecepatan ----------
test('daftar publik boleh disimpan CDN, data admin dan error tidak', async () => {
    const cdn = (res) => res.headers.get('vercel-cdn-cache-control') || '';
    for (const path of ['/product', '/product/wedding', '/posts']) {
        assert.match(cdn(await call(path)), /max-age=\d+/, path);
    }
    for (const res of [await call('/admin', { token: adminToken }), await call('/product/ngawur')]) {
        assert.equal(cdn(res), '');
        assert.match(res.headers.get('cache-control') || '', /no-store/);
    }
});

test('browser selalu mengecek data terbaru, dan admin tidak pernah melihat simpanan', async () => {
    const browser = async (options) => (await call('/product', options)).headers.get('cache-control') || '';
    assert.match(await browser(), /max-age=0/);
    assert.doesNotMatch(await browser(), /stale-while-revalidate/);
    assert.match(await browser({ token: adminToken }), /no-store/);
});

test('situs diizinkan CORS', async () => {
    const res = await call('/product', { headers: { origin: ORIGIN } });
    assert.equal(res.headers.get('access-control-allow-origin'), ORIGIN);
});

test('error server tidak membocorkan detail', async () => {
    const res = await call('/auth', { method: 'POST', body: '{rusak', headers: { 'content-type': 'application/json' } });
    assert.ok(res.status >= 400 && res.status < 500);
    assert.ok(!/at \w+ \(|node_modules/.test(res.text));
});
