const express = require("express");
const cors = require("cors");
const db = require("./database.js");
const bcrypt = require('bcryptjs'); // Necesario para comparar contraseñas

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// --- LOGIN REAL ---
app.post("/api/login", (req, res) => {
    const { username, password } = req.body;
    
    db.get("SELECT * FROM user WHERE username = ?", [username], (err, user) => {
        if (err) return res.status(500).json({ error: "Error de servidor" });
        if (!user) return res.status(404).json({ error: "Usuario no existe" });

        // Verificar contraseña
        const valid = bcrypt.compareSync(password, user.password);
        if (!valid) return res.status(401).json({ error: "Contraseña incorrecta" });

        // Retornar datos del usuario (sin la password)
        res.json({
            id: user.id,
            name: user.name,
            username: user.username
        });
    });
});

// --- CRUD PROTEGIDO (Solo devuelve lo de TU usuario) ---

// LEER PUNTOS (Filtrado por user_id)
app.get("/api/places", (req, res) => {
    const userId = req.query.userId; // El frontend nos dirá quién es
    db.all("SELECT * FROM places WHERE user_id = ?", [userId], (err, rows) => {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ data: rows });
    });
});

// GUARDAR PUNTO (Asociado a tu user_id)
app.post("/api/places", (req, res) => {
    const { userId, name, lat, lon } = req.body;
    const sql = "INSERT INTO places (user_id, name, lat, lon) VALUES (?,?,?,?)";
    db.run(sql, [userId, name, lat, lon], function(err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ id: this.lastID });
    });
});

// BORRAR PUNTO
app.delete("/api/places/:id", (req, res) => {
    db.run("DELETE FROM places WHERE id = ?", req.params.id, function(err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: "deleted" });
    });
});

// LEER RUTAS (Filtrado por user_id)
app.get("/api/myroutes", (req, res) => {
    const userId = req.query.userId;
    db.all("SELECT * FROM saved_routes WHERE user_id = ?", [userId], (err, rows) => {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ data: rows });
    });
});

// GUARDAR RUTA
app.post("/api/myroutes", (req, res) => {
    const { userId, name, origin_lat, origin_lon, dest_lat, dest_lon } = req.body;
    const sql = "INSERT INTO saved_routes (user_id, name, origin_lat, origin_lon, dest_lat, dest_lon) VALUES (?,?,?,?,?,?)";
    db.run(sql, [userId, name, origin_lat, origin_lon, dest_lat, dest_lon], function(err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ id: this.lastID });
    });
});

// BORRAR RUTA
app.delete("/api/myroutes/:id", (req, res) => {
    db.run("DELETE FROM saved_routes WHERE id = ?", req.params.id, function(err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: "deleted" });
    });
});

app.listen(PORT, () => {
    console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
});