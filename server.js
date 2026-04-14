const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
const bcrypt = require('bcrypt');
const path = require('path');
const { randomBytes } = require('crypto');

const app = express();
const port = 3001;
const saltRounds = 10;

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// --- Database Connection ---
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'Ayush', // CHANGE THIS TO YOUR ACTUAL PASSWORD
    database: 'property_management',
    waitForConnections: true,
    connectionLimit: 10
}).promise();

// --- Auth Routes ---
app.post('/api/register', async (req, res) => {
    try {
        const { username, password } = req.body;
        const hashedPassword = await bcrypt.hash(password, saltRounds);
        await pool.query('INSERT INTO users (username, password, role) VALUES (?, ?, "landlord")', [username, hashedPassword]);
        res.status(201).json({ success: true });
    } catch (error) { res.status(500).json({ success: false, message: "Registration failed." }); }
});

app.post('/api/register/tenant', async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const { name, email, password, invitation_code } = req.body;
        const [[prop]] = await connection.query('SELECT id FROM properties WHERE invitation_code = ?', [invitation_code]);
        if (!prop) return res.status(404).json({ success: false, message: "Invalid Code" });
        
        const [tResult] = await connection.query('INSERT INTO tenants (name, email, property_id) VALUES (?, ?, ?)', [name, email, prop.id]);
        const hashedPassword = await bcrypt.hash(password, saltRounds);
        await connection.query('INSERT INTO users (username, password, role, tenant_id) VALUES (?, ?, "tenant", ?)', [email, hashedPassword, tResult.insertId]);
        
        await connection.commit();
        res.status(201).json({ success: true });
    } catch (error) { await connection.rollback(); res.status(500).json({ success: false }); }
    finally { connection.release(); }
});

app.post('/api/login', async (req, res) => {
    try {
        const { username, password, role } = req.body;
        const [rows] = await pool.query('SELECT * FROM users WHERE username = ? AND role = ?', [username, role]);
        if (rows.length === 0) return res.status(401).json({ success: false, message: "Invalid user/role" });
        const match = await bcrypt.compare(password, rows[0].password);
        if (match) res.json({ success: true, role: rows[0].role, token: rows[0].id, tenantId: rows[0].tenant_id });
        else res.status(401).json({ success: false });
    } catch (error) { res.status(500).json({ success: false }); }
});

// --- Landlord Routes ---
app.get('/api/dashboard-stats', async (req, res) => {
    const [[pC]] = await pool.query("SELECT COUNT(*) as c FROM properties");
    const [[tC]] = await pool.query("SELECT COUNT(*) as c FROM tenants");
    const [[rC]] = await pool.query("SELECT COUNT(*) as c FROM maintenance_requests WHERE status='pending'");
    const [[tR]] = await pool.query("SELECT SUM(rent) as s FROM properties");
    const [[rColl]] = await pool.query("SELECT SUM(amount) as s FROM payments WHERE MONTH(payment_date) = MONTH(CURDATE())");
    const [recent] = await pool.query("SELECT p.amount, t.name FROM payments p JOIN tenants t ON p.tenant_id = t.id LIMIT 5");
    res.json({ propertyCount: pC.c, tenantCount: tC.c, requestCount: rC.c, totalMonthlyRent: tR.s || 0, rentCollectedThisMonth: rColl.s || 0, recentPayments: recent });
});

app.get('/api/properties', async (req, res) => {
    const [rows] = await pool.query("SELECT * FROM properties");
    res.json(rows);
});

app.post('/api/properties', async (req, res) => {
    const { address, rent } = req.body;
    const code = randomBytes(3).toString('hex').toUpperCase();
    const [reslt] = await pool.query("INSERT INTO properties (address, rent, invitation_code) VALUES (?, ?, ?)", [address, rent, code]);
    res.json({ id: reslt.insertId, address, rent, invitation_code: code });
});

app.get('/api/tenants', async (req, res) => {
    const [rows] = await pool.query("SELECT t.*, p.address as property_address FROM tenants t LEFT JOIN properties p ON t.property_id = p.id");
    res.json(rows);
});

app.get('/api/requests', async (req, res) => {
    const [rows] = await pool.query("SELECT r.*, p.address as property_address FROM maintenance_requests r JOIN properties p ON r.property_id = p.id");
    res.json(rows);
});

app.patch('/api/requests/:id/complete', async (req, res) => {
    await pool.query("UPDATE maintenance_requests SET status='completed' WHERE id=?", [req.params.id]);
    res.json({ success: true });
});

// --- Tenant Routes ---
app.get('/api/tenant/my-details/:userId', async (req, res) => {
    const [[user]] = await pool.query("SELECT tenant_id FROM users WHERE id=?", [req.params.userId]);
    const [[details]] = await pool.query("SELECT t.name, p.address, p.rent FROM tenants t JOIN properties p ON t.property_id = p.id WHERE t.id=?", [user.tenant_id]);
    const [[paid]] = await pool.query("SELECT SUM(amount) as s FROM payments WHERE tenant_id=? AND MONTH(payment_date)=MONTH(CURDATE())", [user.tenant_id]);
    res.json({ ...details, rentPaidThisMonth: paid.s || 0 });
});

app.post('/api/tenant/pay-rent/:userId', async (req, res) => {
    const [[user]] = await pool.query("SELECT tenant_id FROM users WHERE id=?", [req.params.userId]);
    const [[t]] = await pool.query("SELECT property_id FROM tenants WHERE id=?", [user.tenant_id]);
    await pool.query("INSERT INTO payments (tenant_id, property_id, amount, payment_date) VALUES (?, ?, ?, CURDATE())", [user.tenant_id, t.property_id, req.body.amount]);
    res.json({ success: true });
});

app.post('/api/tenant/raise-request/:userId', async (req, res) => {
    const [[user]] = await pool.query("SELECT tenant_id FROM users WHERE id=?", [req.params.userId]);
    const [[t]] = await pool.query("SELECT property_id FROM tenants WHERE id=?", [user.tenant_id]);
    await pool.query("INSERT INTO maintenance_requests (property_id, issue) VALUES (?, ?)", [t.property_id, req.body.issue]);
    res.json({ success: true });
});

app.get('/api/tenant/my-payments/:userId', async (req, res) => {
    const [[user]] = await pool.query("SELECT tenant_id FROM users WHERE id=?", [req.params.userId]);
    const [rows] = await pool.query("SELECT amount, payment_date FROM payments WHERE tenant_id=? ORDER BY payment_date DESC", [user.tenant_id]);
    res.json(rows);
});

app.get('/api/tenant/my-requests/:userId', async (req, res) => {
    const [[user]] = await pool.query("SELECT tenant_id FROM users WHERE id=?", [req.params.userId]);
    const [[t]] = await pool.query("SELECT property_id FROM tenants WHERE id=?", [user.tenant_id]);
    const [rows] = await pool.query("SELECT issue, status FROM maintenance_requests WHERE property_id=?", [t.property_id]);
    res.json(rows);
});

app.listen(port, () => console.log(`Server at http://localhost:${port}`));