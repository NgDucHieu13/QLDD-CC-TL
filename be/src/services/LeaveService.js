const { sql } = require("../config/db");

// LẤY TẤT CẢ (Kèm tên nhân viên và người duyệt)
async function getAllLeaves() {
    const result = await sql.query(`
        SELECT 
            l.*, 
            u.full_name AS employee_name, 
            approver.full_name AS approver_name
        FROM leaves l
        LEFT JOIN users u ON l.id_user = u.id_user
        LEFT JOIN users approver ON l.approved_by = approver.id_user
    `);
    return result.recordset;
}

// LẤY THEO ID
async function getLeaveById(id) {
    const result = await sql.query(`SELECT * FROM leaves WHERE leave_id = ${id}`);
    return result.recordset[0];
}

// TẠO ĐƠN NGHỈ PHÉP
async function createLeave(data) {
    await sql.query(`
        INSERT INTO leaves (leave_id, id_user, leave_type, from_date, to_date, leave_hours, status, approved_by, reason)
        VALUES (
            ${data.leave_id}, 
            ${data.id_user}, 
            N'${data.leave_type}', 
            '${data.from_date}', 
            '${data.to_date}', 
            ${data.leave_hours}, 
            N'${data.status}', 
            ${data.approved_by || 'NULL'}, 
            N'${data.reason}'
        )
    `);
}

// CẬP NHẬT ĐƠN NGHỈ PHÉP
async function updateLeave(id, data) {
    await sql.query(`
        UPDATE leaves
        SET 
            id_user = ${data.id_user},
            leave_type = N'${data.leave_type}',
            from_date = '${data.from_date}',
            to_date = '${data.to_date}',
            leave_hours = ${data.leave_hours},
            status = N'${data.status}',
            approved_by = ${data.approved_by || 'NULL'},
            reason = N'${data.reason}'
        WHERE leave_id = ${id}
    `);
}

// XÓA ĐƠN NGHỈ PHÉP
async function deleteLeave(id) {
    await sql.query(`DELETE FROM leaves WHERE leave_id = ${id}`);
}

// DUYỆT NGHỈ PHÉP
async function approveLeave(id, approver_id) {
    await sql.query(`
        UPDATE leaves
        SET status = N'Approved', approved_by = ${approver_id}
        WHERE leave_id = ${id}
    `);
}

// KIỂM TRA NHÂN VIÊN CÓ THUỘC DỰ ÁN DO PM QUẢN LÝ KHÔNG
async function checkUserInPMProjects(id_user, pm_id) {
    const result = await sql.query(`
        SELECT TOP 1 1
        FROM assignments a
        JOIN tasks t ON a.task_id = t.task_id
        JOIN projects p ON t.project_id = p.project_id
        WHERE a.id_user = ${id_user} AND p.pm_id = ${pm_id} AND a.status = N'Đang làm'
    `);
    return result.recordset.length > 0;
}

// LẤY NGHỈ PHÉP CỦA NHÂN VIÊN
async function getMyLeaves(id_user) {
    const result = await sql.query(`
        SELECT 
            l.*, 
            u.full_name AS employee_name, 
            approver.full_name AS approver_name
        FROM leaves l
        LEFT JOIN users u ON l.id_user = u.id_user
        LEFT JOIN users approver ON l.approved_by = approver.id_user
        WHERE l.id_user = ${id_user}
    `);
    return result.recordset;
}

module.exports = {
    getAllLeaves,
    getLeaveById,
    createLeave,
    updateLeave,
    deleteLeave,
    approveLeave,
    checkUserInPMProjects,
    getMyLeaves
};