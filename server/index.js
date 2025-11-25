const express = require("express");
const cors = require("cors");
const db = require("./database.js"); // Importamos la base de datos

// 1. CREAR LA APP 
const app = express();
const PORT = 3000;

// 2. CONFIGURACIÓN BÁSICA
app.use(cors());
app.use(express.json());

// 3. RUTAS

// Ruta de prueba
app.get("/", (req, res) => {
    res.json({ message: "Servidor funcionando correctamente" });
});

// Ruta para obtener las rutas del mapa (Requisito API)
app.get("/api/routes", (req, res) => {
    const sql = "SELECT * FROM routes";
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(400).json({ "error": err.message });
            return;
        }
        res.json({
            "message": "success",
            "data": rows
        });
    });
});

// (Opcional) Dejamos la ruta de login declarada por si la usas a futuro, 
// pero ya no bloqueará tu servidor si no la llamas.
app.post("/api/login", (req, res) => {
    // Login simplificado para evitar errores
    res.status(200).json({ message: "Login endpoint activo" });
});

// 4. INICIAR EL SERVIDOR
app.listen(PORT, () => {
    console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
});