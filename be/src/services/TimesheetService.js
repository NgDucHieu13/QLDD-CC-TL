const { sql } = require("../config/db");

// LẤY TẤT CẢ (Kèm thông tin liên quan)
async function getAllTimesheets() {
    const result = await sql.query(`
        SELECT 
            ts.*, 
            u.full_name AS employee_name, 
            t.task_name,
            approver.full_name AS approver_name
        FROM timesheets ts
        LEFT JOIN users u ON ts.id_user = u.id_user
        LEFT JOIN tasks t ON ts.task_id = t.task_id
        LEFT JOIN users approver ON ts.approved_by = approver.id_user
    `);
    return result.recordset;
}

// LẤY THEO ID
async function getTimesheetById(id) {
    const result = await sql.query(`SELECT * FROM timesheets WHERE timesheet_id = ${id}`);
    return result.recordset[0];
}

// TẠO MỚI CHẤM CÔNG
async function createTimesheet(data) {
    await sql.query(`
        INSERT INTO timesheets (timesheet_id, id_user, task_id, work_date, work_hours, status, approved_by)
        VALUES (
            ${data.timesheet_id}, 
            ${data.id_user}, 
            ${data.task_id}, 
            '${data.work_date}', 
            ${data.work_hours}, 
            N'${data.status}', 
            ${data.approved_by || 'NULL'}
        )
    `);
}

// CẬP NHẬT CHẤM CÔNG
async function updateTimesheet(id, data) {
    await sql.query(`
        UPDATE timesheets
        SET 
            id_user = ${data.id_user},
            task_id = ${data.task_id},
            work_date = '${data.work_date}',
            work_hours = ${data.work_hours},
            status = N'${data.status}',
            approved_by = ${data.approved_by || 'NULL'}
        WHERE timesheet_id = ${id}
    `);
}

// XÓA CHẤM CÔNG
async function deleteTimesheet(id) {
    await sql.query(`DELETE FROM timesheets WHERE timesheet_id = ${id}`);
}

// DUYỆT CHẤM CÔNG
async function approveTimesheet(id, approver_id) {
    await sql.query(`
        UPDATE timesheets
        SET status = N'Approved', approved_by = ${approver_id}
        WHERE timesheet_id = ${id}
    `);
}

// LẤY CHẤM CÔNG CỦA PM (DỰ ÁN MÌNH QUẢN LÝ)
async function getTimesheetsByPm(pmId) {
    const result = await sql.query(`
        SELECT 
            ts.*, 
            u.full_name AS employee_name, 
            t.task_name,
            approver.full_name AS approver_name
        FROM timesheets ts
        LEFT JOIN users u ON ts.id_user = u.id_user
        LEFT JOIN tasks t ON ts.task_id = t.task_id
        LEFT JOIN projects p ON t.project_id = p.project_id
        LEFT JOIN users approver ON ts.approved_by = approver.id_user
        WHERE p.pm_id = ${pmId}
    `);
    return result.recordset;
}

// LẤY CHẤM CÔNG CỦA NHÂN VIÊN
async function getMyTimesheets(id_user) {
    const result = await sql.query(`
        SELECT 
            ts.*, 
            u.full_name AS employee_name, 
            t.task_name,
            approver.full_name AS approver_name
        FROM timesheets ts
        LEFT JOIN users u ON ts.id_user = u.id_user
        LEFT JOIN tasks t ON ts.task_id = t.task_id
        LEFT JOIN users approver ON ts.approved_by = approver.id_user
        WHERE ts.id_user = ${id_user}
    `);
    return result.recordset;
}

module.exports = {
    getAllTimesheets,
    getTimesheetById,
    createTimesheet,
    updateTimesheet,
    deleteTimesheet,
    approveTimesheet,
    getMyTimesheets,
    getTimesheetsByPm
};