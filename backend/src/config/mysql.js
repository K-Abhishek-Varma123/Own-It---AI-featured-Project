import mysql from 'mysql2/promise';
import config from './config.js';

const pool = mysql.createPool({
    host: config.MYSQL_HOST,
    user: config.MYSQL_USER,
    password: config.MYSQL_PASSWORD,
    database: config.MYSQL_DATABASE,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

export async function connectMyDb() {
    try {
        const connection = await pool.getConnection();
        console.log("Successfully connected to MySQL");
        connection.release(); // Always release the test connection back to the pool
    } catch (err) {
        throw new Error("Error connecting to MySQL: " + err.message);
    }
}

export default pool;
