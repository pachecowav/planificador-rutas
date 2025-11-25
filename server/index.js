const express = require("express");
const cors = require("cors");
const db = require("./database.js");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// --- ENDPOINTS PUNTOS FAVORITOS ---
app.get("/api/places", (req, res) => {
    db.all("SELECT * FROM places", [], (err, rows) => {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ data: rows });
    });
});

app.post("/api/places", (req, res) => {
    const { name, lat, lon } = req.body;
    const sql = "INSERT INTO places (name, lat, lon) VALUES (?,?,?)";
    db.run(sql, [name, lat, lon], function(err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ id: this.lastID });
    });
});

app.delete("/api/places/:id", (req, res) => {
    db.run("DELETE FROM places WHERE id = ?", req.params.id, function(err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: "deleted" });
    });
});

// --- ENDPOINTS RUTAS GUARDADAS ---
app.get("/api/myroutes", (req, res) => {
    db.all("SELECT * FROM saved_routes", [], (err, rows) => {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ data: rows });
    });
});

app.post("/api/myroutes", (req, res) => {
    const { name, origin_lat, origin_lon, dest_lat, dest_lon } = req.body;
    const sql = "INSERT INTO saved_routes (name, origin_lat, origin_lon, dest_lat, dest_lon) VALUES (?,?,?,?,?)";
    db.run(sql, [name, origin_lat, origin_lon, dest_lat, dest_lon], function(err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ id: this.lastID });
    });
});

app.delete("/api/myroutes/:id", (req, res) => {
    db.run("DELETE FROM saved_routes WHERE id = ?", req.params.id, function(err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: "deleted" });
    });
});

app.listen(PORT, () => {
    console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
});