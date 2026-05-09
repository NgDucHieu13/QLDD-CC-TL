require('dotenv').config(); // Load biến môi trường
const sql = require("mssql");

const config = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER,
    database: process.env.DB_DATABASE,
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};

const connectDB = async () => {
    try {
        await sql.connect(config);
        console.log("✅ Kết nối Database thành công!");
    } catch (err) {
        console.error("❌ Kết nối thất bại: ", err);
    }
};

module.exports = {
    connectDB,
    sql
};