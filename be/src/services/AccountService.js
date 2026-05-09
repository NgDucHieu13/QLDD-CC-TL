const { sql } = require("../config/db");

async function getAllAccounts() {
    const result = await sql.query(`
        SELECT a.id_user, a.username, a.role, u.full_name, u.email
        FROM accounts a
        LEFT JOIN users u ON a.id_user = u.id_user
        ORDER BY a.id_user
    `);
    return result.recordset;
}

async function getAccountByUserId(id_user) {
    const request = new sql.Request();
    request.input("id_user", sql.Int, id_user);

    const result = await request.query(`
        SELECT a.id_user, a.username, a.role, u.full_name, u.email
        FROM accounts a
        LEFT JOIN users u ON a.id_user = u.id_user
        WHERE a.id_user=@id_user
    `);
    return result.recordset[0] || null;
}

async function createAccount(account) {
    const request = new sql.Request();
    request.input("account_id", sql.Int, account.id_user);
    request.input("id_user", sql.Int, account.id_user);
    request.input("username", sql.VarChar, account.username);
    request.input("password_hash", sql.VarChar, account.password || account.password_hash);
    request.input("role", sql.VarChar, account.role);

    await request.query(`
        INSERT INTO accounts(account_id, id_user, username, password_hash, role)
        VALUES (@account_id, @id_user, @username, @password_hash, @role)
    `);

    return getAccountByUserId(account.id_user);
}

async function updateAccount(id_user, account) {
    const request = new sql.Request();
    request.input("id_user", sql.Int, id_user);
    request.input("username", sql.VarChar, account.username);
    request.input("role", sql.VarChar, account.role);

    if (account.password || account.password_hash) {
        request.input("password_hash", sql.VarChar, account.password || account.password_hash);
        await request.query(`
            UPDATE accounts
            SET username=@username,
                password_hash=@password_hash,
                role=@role
            WHERE id_user=@id_user
        `);
    } else {
        await request.query(`
            UPDATE accounts
            SET username=@username,
                role=@role
            WHERE id_user=@id_user
        `);
    }

    return getAccountByUserId(id_user);
}

async function updateOwnAccount(id_user, account) {
    const request = new sql.Request();
    request.input("id_user", sql.Int, id_user);
    request.input("username", sql.VarChar, account.username);

    if (account.password || account.password_hash) {
        request.input("password_hash", sql.VarChar, account.password || account.password_hash);
        await request.query(`
            UPDATE accounts
            SET username=@username,
                password_hash=@password_hash
            WHERE id_user=@id_user
        `);
    } else {
        await request.query(`
            UPDATE accounts
            SET username=@username
            WHERE id_user=@id_user
        `);
    }

    return getAccountByUserId(id_user);
}

async function deleteAccount(id_user) {
    const request = new sql.Request();
    request.input("id_user", sql.Int, id_user);

    await request.query(`
        DELETE FROM accounts WHERE id_user=@id_user
    `);
}

module.exports = {
    getAllAccounts,
    getAccountByUserId,
    createAccount,
    updateAccount,
    updateOwnAccount,
    deleteAccount
};
