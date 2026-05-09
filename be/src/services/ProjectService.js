const { sql } = require("../config/db");

// GET ALL
async function getAllProjects() {
    const result = await sql.query("SELECT * FROM projects");
    return result.recordset;
}

// GET BY ID
async function getProjectById(id) {
    const result = await sql.query(`
        SELECT * FROM projects WHERE project_id = ${id}
    `);
    return result.recordset[0];
}

// CREATE
async function createProject(pj) {
    await sql.query(`
        INSERT INTO projects(project_id, project_name, description, pm_id, start_date, end_date, status)
        VALUES (
            ${pj.project_id},
            N'${pj.project_name}',
            N'${pj.description}',
            ${pj.pm_id},
            '${pj.start_date}',
            '${pj.end_date}',
            N'${pj.status}'
        )
    `);
}

// UPDATE
async function updateProject(id, pj) {
    await sql.query(`
        UPDATE projects
        SET
            project_name=N'${pj.project_name}',
            description=N'${pj.description}',
            pm_id=${pj.pm_id},
            start_date='${pj.start_date}',
            end_date='${pj.end_date}',
            status=N'${pj.status}'
        WHERE project_id=${id}
    `);
}

// DELETE
async function deleteProject(id) {
    const request = new sql.Request();
    request.input("project_id", sql.Int, id);

    const related = await request.query(`
        SELECT COUNT(*) AS total
        FROM tasks
        WHERE project_id=@project_id
    `);

    if (related.recordset[0].total > 0) {
        const error = new Error("Không thể xóa vì vẫn còn dữ liệu liên quan");
        error.statusCode = 409;
        throw error;
    }

    await request.query(`
        DELETE FROM projects WHERE project_id=@project_id
    `);
}

// SEARCH
async function searchProjects(keyword) {
    const result = await sql.query(`
        SELECT *
        FROM projects
        WHERE project_name LIKE N'%${keyword}%'
    `);
    return result.recordset;
}

//
// 
async function getMyProjects(pmId) {
    const result = await sql.query(`
        SELECT * FROM projects 
        WHERE pm_id = ${pmId}
    `);
    return result.recordset;
}

// LẤY DỰ ÁN ĐƯỢC GÁN CHO NHÂN VIÊN
async function getAssignedProjects(id_user) {
    const result = await sql.query(`
        SELECT DISTINCT p.* 
        FROM projects p
        JOIN tasks t ON p.project_id = t.project_id
        JOIN assignments a ON t.task_id = a.task_id
        WHERE a.id_user = ${id_user}
    `);
    return result.recordset;
}

module.exports = {
    getAllProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject,
    searchProjects,
    getMyProjects,
    getAssignedProjects
};