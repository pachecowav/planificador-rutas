const express = require("express");
const cors = require("cors");
const db = require("./database.js"); // Aquí importamos tu archivo de base de datos

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Ruta de prueba para ver si el servidor responde
app.get("/", (req, res) => {
    res.json({ message: "¡El servidor del Planificador de Rutas está vivo!" });
});

// Ruta para obtener las rutas de transporte (API)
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

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});