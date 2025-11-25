const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');

const DBSOURCE = "scheduler.sqlite";

let db = new sqlite3.Database(DBSOURCE, (err) => {
    if (err) {
        console.error(err.message);
        throw err;
    } else {
        console.log('Conectado a la base de datos SQLite.');

        // 1. TABLA DE USUARIOS
        db.run(`CREATE TABLE user (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name text, 
            username text UNIQUE, 
            password text
            )`, (err) => {
                if (!err) {
                    // USUARIO 1: Benjamín Pacheco (Dueño)
                    const passBenja = 'pachecowav'; 
                    const hashBenja = bcrypt.hashSync(passBenja, 10);
                    db.run('INSERT INTO user (name, username, password) VALUES (?,?,?)', 
                        ["Benjamín Pacheco", "pachecowav", hashBenja]);

                    // USUARIO 2: Invitado (Temporal)
                    const passGuest = '123456'; 
                    const hashGuest = bcrypt.hashSync(passGuest, 10);
                    db.run('INSERT INTO user (name, username, password) VALUES (?,?,?)', 
                        ["Invitado", "invitado", hashGuest]);
                    
                    console.log("Usuarios 'pachecowav' e 'invitado' creados.");
                }
            });

        // 2. PUNTOS FAVORITOS (Con columna user_id para privacidad)
        db.run(`CREATE TABLE places (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER, 
            name text,
            lat real,
            lon real
            )`, (err) => {});

        // 3. RUTAS GUARDADAS (Con columna user_id para privacidad)
        db.run(`CREATE TABLE saved_routes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            name text,
            origin_lat real,
            origin_lon real,
            dest_lat real,
            dest_lon real
            )`, (err) => {});
    }
});

module.exports = db;