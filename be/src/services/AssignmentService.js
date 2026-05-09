const { sql } = require("../config/db");

// LẤY TẤT CẢ (Kèm thông tin User và Task)
async function getAllAssignments() {
    const result = await sql.query(`
        SELECT a.*, u.full_name, t.task_name, p.project_id, p.project_name
        FROM assignments a
        LEFT JOIN users u ON a.id_user = u.id_user
        LEFT JOIN tasks t ON a.task_id = t.task_id
        LEFT JOIN projects p ON t.project_id = p.project_id
    `);
    return result.recordset;
}

async function getAssignmentsByPm(pmId) {
    const result = await sql.query(`
        SELECT a.*, u.full_name, t.task_name, p.project_id, p.project_name
        FROM assignments a
        LEFT JOIN users u ON a.id_user = u.id_user
        LEFT JOIN tasks t ON a.task_id = t.task_id
        LEFT JOIN projects p ON t.project_id = p.project_id
        WHERE p.pm_id = ${pmId}
    `);
    return result.recordset;
}

// LẤY THEO ID
async function getAssignmentById(id) {
    const result = await sql.query(`SELECT * FROM assignments WHERE assignment_id = ${id}`);
    return result.recordset[0];
}

// TẠO MỚI PHÂN CÔNG
async function createAssignment(data) {
    await sql.query(`
        INSERT INTO assignments (assignment_id, id_user, task_id, assigned_date, end_date, status)
        VALUES (
            ${data.assignment_id}, 
            ${data.id_user}, 
            ${data.task_id}, 
            '${data.assigned_date}', 
            '${data.end_date}', 
            N'${data.status}'
        )
    `);
}

// CẬP NHẬT PHÂN CÔNG
async function updateAssignment(id, data) {
    await sql.query(`
        UPDATE assignments
        SET 
            id_user = ${data.id_user},
            task_id = ${data.task_id},
            assigned_date = '${data.assigned_date}',
            end_date = '${data.end_date}',
            status = N'${data.status}'
        WHERE assignment_id = ${id}
    `);
}

// XÓA PHÂN CÔNG
async function deleteAssignment(id) {
    await sql.query(`DELETE FROM assignments WHERE assignment_id = ${id}`);
}

// KIỂM TRA PHÂN CÔNG ĐANG ACTIVE CỦA USER
async function checkUserActiveAssignment(id_user) {
    const result = await sql.query(`
        SELECT * FROM assignments 
        WHERE id_user = ${id_user} AND status = N'Đang làm'
    `);
    return result.recordset;
}

// KẾT THÚC CÁC PHÂN CÔNG ĐANG ACTIVE (ĐỂ GHI ĐÈ)
async function endActiveAssignments(id_user) {
    await sql.query(`
        UPDATE assignments 
        SET status = N'Đã chuyển'
        WHERE id_user = ${id_user} AND status = N'Đang làm'
    `);
}

module.exports = {
    getAllAssignments,
    getAssignmentsByPm,
    getAssignmentById,
    createAssignment,
    updateAssignment,
    deleteAssignment,
    checkUserActiveAssignment,
    endActiveAssignments
};