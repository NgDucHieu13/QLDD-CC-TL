const { sql } = require("../config/db");

// GET ALL
async function getAllUsers() {
    const result = await sql.query("SELECT * FROM users");
    return result.recordset;
}

// GET BY ID
async function getUserById(id) {
    const result = await sql.query(`
        SELECT * FROM users WHERE id_user = ${id}
    `);

    return result.recordset[0];
}

// CREATE
async function createUser(user) {
    const request = new sql.Request();
    request.input("id_user", sql.Int, user.id_user);
    request.input("full_name", sql.NVarChar, user.full_name);
    request.input("email", sql.VarChar, user.email);
    request.input("phone", sql.VarChar, user.phone);

    const result = await request.query(`
        INSERT INTO users(id_user, full_name, email, phone)
        VALUES (@id_user, @full_name, @email, @phone)

        SELECT *
        FROM users
        WHERE id_user = @id_user
    `);

    return result.recordset[0];
}

// UPDATE
async function updateUser(id, user) {
    const request = new sql.Request();
    request.input("id_user", sql.Int, id);
    request.input("full_name", sql.NVarChar, user.full_name);
    request.input("email", sql.VarChar, user.email);
    request.input("phone", sql.VarChar, user.phone);

    await request.query(`
        UPDATE users
        SET
            full_name=@full_name,
            email=@email,
            phone=@phone
        WHERE id_user=@id_user
    `);
}

// DELETE
async function deleteUser(id) {
    const request = new sql.Request();
    request.input("id_user", sql.Int, id);

    const related = await request.query(`
        SELECT COUNT(*) AS total
        FROM assignments
        WHERE id_user=@id_user
    `);

    if (related.recordset[0].total > 0) {
        const error = new Error("Không thể xóa vì vẫn còn dữ liệu liên quan");
        error.statusCode = 409;
        throw error;
    }

    await request.query(`
        DELETE FROM accounts WHERE id_user=@id_user
        DELETE FROM users WHERE id_user=@id_user
    `);
}

// SEARCH
async function searchUsers(keyword) {
    const request = new sql.Request();
    request.input("keyword", sql.NVarChar, `%${keyword}%`);

    const result = await request.query(`
        SELECT *
        FROM users
        WHERE full_name LIKE @keyword
           OR email LIKE @keyword
           OR phone LIKE @keyword
    `);

    return result.recordset;
}

// LẤY DANH SÁCH NHÂN VIÊN ĐANG RẢNH
async function getAvailableUsers() {
    const result = await sql.query(`
        SELECT u.* 
        FROM users u
        WHERE u.id_user NOT IN (
            SELECT id_user 
            FROM assignments 
            WHERE status = N'Đang làm'
        )
    `);
    return result.recordset;
}

async function getAccountByUserId(id_user) {
    const result = await sql.query(`
        SELECT a.username, a.role
        FROM accounts a
        WHERE a.id_user = ${id_user}
    `);
    return result.recordset[0] || null;
}

module.exports = {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
    searchUsers,
    getAvailableUsers,
    getAccountByUserId
};