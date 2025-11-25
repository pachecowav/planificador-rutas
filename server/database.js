const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');

const DBSOURCE = "scheduler.sqlite";

let db = new sqlite3.Database(DBSOURCE, (err) => {
    if (err) {
        console.error(err.message);
        throw err;
    } else {
        console.log('Conectado a la base de datos SQLite.');

        // 1. USUARIOS
        db.run(`CREATE TABLE user (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name text, 
            email text UNIQUE, 
            password text, 
            CONSTRAINT email_unique UNIQUE (email)
            )`, (err) => {
                if (!err) {
                    const password = 'Desidueye123'; 
                    const salt = bcrypt.genSaltSync(10);
                    const hash = bcrypt.hashSync(password, salt);
                    const insert = 'INSERT INTO user (name, email, password) VALUES (?,?,?)';
                    db.run(insert, ["Benjamin Admin", "adminbenjamin@uai.cl", hash]);
                }
            });

        // 2. RUTAS DE METRO (Línea 4 fija)
        // (Simplificado: En la app real usamos el array de coordenadas del frontend, 
        //  aquí dejamos la tabla por si quieres guardar info extra a futuro)
        db.run(`CREATE TABLE routes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name text
            )`, (err) => {});

        // 3. NUEVA TABLA: PUNTOS FAVORITOS (CRUD 1)
        db.run(`CREATE TABLE places (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name text,
            lat real,
            lon real
            )`, (err) => {
                if (!err) console.log("Tabla 'places' creada.");
            });

        // 4. NUEVA TABLA: RUTAS GUARDADAS (CRUD 2)
        db.run(`CREATE TABLE saved_routes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name text,
            origin_lat real,
            origin_lon real,
            dest_lat real,
            dest_lon real
            )`, (err) => {
                if (!err) console.log("Tabla 'saved_routes' creada.");
            });
    }
});

module.exports = db;