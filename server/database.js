const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');

// Nombre del archivo de la base de datos local
const DBSOURCE = "scheduler.sqlite";

// Conexión a la base de datos
let db = new sqlite3.Database(DBSOURCE, (err) => {
    if (err) {
        // Si hay error al conectar
        console.error(err.message);
        throw err;
    } else {
        console.log('Conectado a la base de datos SQLite.');

        // ---------------------------------------------------------
        // 1. TABLA DE USUARIOS (Requisito: Autenticación y Cifrado)
        // ---------------------------------------------------------
        db.run(`CREATE TABLE user (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name text, 
            email text UNIQUE, 
            password text, 
            CONSTRAINT email_unique UNIQUE (email)
            )`,
            (err) => {
                if (err) {
                    // La tabla ya existe, no hacemos nada
                } else {
                    // La tabla se acaba de crear, creamos un usuario admin de prueba
                    // La contraseña será "admin123" pero cifrada con hash
                    const password = 'admin123'; 
                    const salt = bcrypt.genSaltSync(10);
                    const hash = bcrypt.hashSync(password, salt);

                    const insert = 'INSERT INTO user (name, email, password) VALUES (?,?,?)';
                    db.run(insert, ["Admin User", "admin@uai.cl", hash]);
                    console.log("Tabla 'user' creada y usuario admin insertado.");
                }
            });

        // ---------------------------------------------------------
        // 2. TABLA DE RUTAS (Tu idea: Macul y Peñalolén)
        // ---------------------------------------------------------
        db.run(`CREATE TABLE routes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            type text,           -- 'METRO' o 'BUS'
            name text,           -- Ej: 'Línea 4', '504'
            origin text,         -- Ej: 'Tobalaba'
            destination text,    -- Ej: 'Plaza de Puente Alto'
            frequency_min integer, -- Frecuencia inventada en minutos
            details text         -- Descripción del recorrido
            )`,
            (err) => {
                if (err) {
                    // La tabla ya existe
                } else {
                    // Insertamos datos INVENTADOS pero realistas de Macul/Peñalolén
                    const insert = 'INSERT INTO routes (type, name, origin, destination, frequency_min, details) VALUES (?,?,?,?,?,?)';
                    
                    // Metro Línea 4 (Pasa por Macul y Peñalolén: Estaciones Quilín, Las Torres, Macul)
                    db.run(insert, ["METRO", "Línea 4", "Tobalaba", "Plaza de Puente Alto", 6, "Pasa por Rotonda Quilín y Estación Macul."]);
                    
                    // Recorrido 504 (Clásico de Peñalolén hacia el centro)
                    db.run(insert, ["BUS", "504", "Hospital Dipreca", "Mapocho", 12, "Baja por Av. Quilín, pasa por Hospital Luis Tisné."]);

                    // Recorrido 514 (Peñalolén a San Joaquín/Macul)
                    db.run(insert, ["BUS", "514", "Diagonal Las Torres", "Metro Franklin", 15, "Conecta Peñalolén alto con sector Macul."]);

                    // Recorrido D02 (Local)
                    db.run(insert, ["BUS", "D02", "Álvaro Casanova", "Metro Plaza Egaña", 20, "Recorrido local transversal por la comuna."]);

                    console.log("Tabla 'routes' creada con datos de Macul/Peñalolén.");
                }
            });
            
        // ---------------------------------------------------------
        // 3. TABLA DE EVENTOS/CALENDARIO (Para el planificador)
        // ---------------------------------------------------------
        db.run(`CREATE TABLE events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            title text,
            start_time text,
            end_time text,
            route_id INTEGER, -- Ruta asignada para llegar a este evento
            FOREIGN KEY(user_id) REFERENCES user(id)
            )`, (err) => {
                if (!err) console.log("Tabla 'events' creada para el calendario.");
            });
    }
});

module.exports = db;