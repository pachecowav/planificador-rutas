const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');

const DBSOURCE = "scheduler.sqlite";

let db = new sqlite3.Database(DBSOURCE, (err) => {
    if (err) {
        console.error(err.message);
        throw err;
    } else {
        console.log('Conectado a la base de datos SQLite.');

        // 1. TABLA DE USUARIOS (Actualizada con tus datos)
        db.run(`CREATE TABLE user (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name text, 
            email text UNIQUE, 
            password text, 
            CONSTRAINT email_unique UNIQUE (email)
            )`,
            (err) => {
                if (err) {
                    // Tabla ya existe
                } else {
                    // AQUÍ ESTÁ EL CAMBIO DE CREDENCIALES
                    const password = 'Desidueye123'; 
                    const salt = bcrypt.genSaltSync(10);
                    const hash = bcrypt.hashSync(password, salt);

                    const insert = 'INSERT INTO user (name, email, password) VALUES (?,?,?)';
                    // Usuario personalizado
                    db.run(insert, ["Benjamin Admin", "adminbenjamin@uai.cl", hash]);
                    console.log("Usuario 'adminbenjamin' creado exitosamente.");
                }
            });

        // 2. TABLA DE RUTAS (Solo Metro, sin micros)
        db.run(`CREATE TABLE routes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            type text,
            name text,
            origin text,
            destination text,
            frequency_min integer,
            details text
            )`,
            (err) => {
                if (err) {
                    // Tabla ya existe
                } else {
                    // Solo insertamos el Metro con frecuencia de 7 min como pediste
                    const insert = 'INSERT INTO routes (type, name, origin, destination, frequency_min, details) VALUES (?,?,?,?,?,?)';
                    
                    db.run(insert, ["METRO", "Línea 4", "Tobalaba", "Plaza de Puente Alto", 7, "Pasa por Estación Quilín. Dirección clave: Av. Americo Vespucio 3121."]);
                    
                    console.log("Tabla 'routes' creada solo con Metro (Micros eliminadas).");
                }
            });

        // 3. TABLA DE EVENTOS
        db.run(`CREATE TABLE events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            title text,
            start_time text,
            end_time text,
            route_id INTEGER,
            FOREIGN KEY(user_id) REFERENCES user(id)
            )`, (err) => {
                if (!err) console.log("Tabla 'events' lista.");
            });
    }
});

module.exports = db;