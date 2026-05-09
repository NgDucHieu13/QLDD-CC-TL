const { sql } = require("../config/db");

// LẤY TẤT CẢ TASK (Kèm tên Project để dễ nhìn)
async function getAllTasks() {
    const result = await sql.query(`
        SELECT t.*, p.project_name 
        FROM tasks t
        LEFT JOIN projects p ON t.project_id = p.project_id
    `);
    return result.recordset;
}

async function getTasksByProject(projectId) {
    const result = await sql.query(`
        SELECT t.*, p.project_name 
        FROM tasks t
        LEFT JOIN projects p ON t.project_id = p.project_id
        WHERE t.project_id = ${projectId}
    `);
    return result.recordset;
}

async function getTasksByPm(pmId) {
    const result = await sql.query(`
        SELECT t.*, p.project_name 
        FROM tasks t
        LEFT JOIN projects p ON t.project_id = p.project_id
        WHERE p.pm_id = ${pmId}
    `);
    return result.recordset;
}

// LẤY THEO ID
async function getTaskById(id) {
    const result = await sql.query(`SELECT * FROM tasks WHERE task_id = ${id}`);
    return result.recordset[0];
}

// TẠO MỚI TASK
async function createTask(task) {
    await sql.query(`
        INSERT INTO tasks (task_id, project_id, task_name, description, status, estimate_hours, start_date, end_date)
        VALUES (
            ${task.task_id}, 
            ${task.project_id}, 
            N'${task.task_name}', 
            N'${task.description}', 
            N'${task.status}', 
            ${task.estimate_hours}, 
            '${task.start_date}', 
            '${task.end_date}'
        )
    `);
}

// CẬP NHẬT TASK
async function updateTask(id, task) {
    await sql.query(`
        UPDATE tasks
        SET 
            project_id = ${task.project_id},
            task_name = N'${task.task_name}',
            description = N'${task.description}',
            status = N'${task.status}',
            estimate_hours = ${task.estimate_hours},
            start_date = '${task.start_date}',
            end_date = '${task.end_date}'
        WHERE task_id = ${id}
    `);
}

// XÓA TASK
async function deleteTask(id) {
    await sql.query(`DELETE FROM tasks WHERE task_id = ${id}`);
}

// TÌM KIẾM THEO TÊN TASK
async function searchTasks(keyword) {
    const result = await sql.query(`
        SELECT * FROM tasks 
        WHERE task_name LIKE N'%${keyword}%'
    `);
    return result.recordset;
}

async function searchTasksByPm(keyword, pmId) {
    const result = await sql.query(`
        SELECT t.*, p.project_name 
        FROM tasks t
        LEFT JOIN projects p ON t.project_id = p.project_id
        WHERE t.task_name LIKE N'%${keyword}%'
        AND p.pm_id = ${pmId}
    `);
    return result.recordset;
}

// LẤY TASK ĐƯỢC GÁN CHO NHÂN VIÊN
async function getAssignedTasks(id_user) {
    const result = await sql.query(`
        SELECT t.*, p.project_name 
        FROM tasks t
        JOIN assignments a ON t.task_id = a.task_id
        LEFT JOIN projects p ON t.project_id = p.project_id
        WHERE a.id_user = ${id_user}
    `);
    return result.recordset;
}

module.exports = {
    getAllTasks,
    getTasksByProject,
    getTasksByPm,
    getTaskById,
    createTask,
    updateTask,
    deleteTask,
    searchTasks,
    searchTasksByPm,
    getAssignedTasks
};