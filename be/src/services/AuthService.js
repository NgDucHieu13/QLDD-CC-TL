const { sql } = require("../config/db");

async function findUserByCredentials(username, password) {
    try {
        // JOIN bảng accounts và users dựa trên id_user
        const result = await sql.query(`
            SELECT 
                u.id_user, 
                a.username, 
                u.full_name, 
                a.role 
            FROM accounts a
            JOIN users u ON a.id_user = u.id_user
            WHERE a.username = '${username}' AND a.password_hash = '${password}'
        `);
        
        return result.recordset.length > 0 ? result.recordset[0] : null;
    } catch (error) {
        throw new Error("Lỗi truy vấn cơ sở dữ liệu: " + error.message);
    }
}

module.exports = { findUserByCredentials };