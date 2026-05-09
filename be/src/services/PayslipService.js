const { sql } = require("../config/db");

async function getAllPayslips() {
    const result = await sql.query("SELECT * FROM payslips");
    return result.recordset;
}

async function getMyPayslips(id_user) {
    const result = await sql.query(`SELECT * FROM payslips WHERE id_user = ${id_user}`);
    return result.recordset;
}

async function getPayslipById(id) {
    const result = await sql.query(`SELECT * FROM payslips WHERE payslip_id = ${id}`);
    return result.recordset[0];
}

async function createPayslip(data) {
    await sql.query(`
        INSERT INTO payslips (payslip_id, payroll_run_id, id_user, total_work_hours, total_ot_hours, total_leave_hours, gross_salary, deductions, net_salary, pdf_path)
        VALUES (
            ${data.payslip_id}, 
            ${data.payroll_run_id}, 
            ${data.id_user}, 
            ${data.total_work_hours || 0}, 
            ${data.total_ot_hours || 0}, 
            ${data.total_leave_hours || 0}, 
            ${data.gross_salary || 0}, 
            ${data.deductions || 0}, 
            ${data.net_salary || 0}, 
            N'${data.pdf_path || ''}'
        )
    `);
}

async function updatePayslip(id, data) {
    await sql.query(`
        UPDATE payslips
        SET 
            payroll_run_id = ${data.payroll_run_id},
            id_user = ${data.id_user},
            total_work_hours = ${data.total_work_hours || 0},
            total_ot_hours = ${data.total_ot_hours || 0},
            total_leave_hours = ${data.total_leave_hours || 0},
            gross_salary = ${data.gross_salary || 0},
            deductions = ${data.deductions || 0},
            net_salary = ${data.net_salary || 0},
            pdf_path = N'${data.pdf_path || ''}'
        WHERE payslip_id = ${id}
    `);
}

async function deletePayslip(id) {
    await sql.query(`DELETE FROM payslips WHERE payslip_id = ${id}`);
}

module.exports = {
    getAllPayslips,
    getMyPayslips,
    getPayslipById,
    createPayslip,
    updatePayslip,
    deletePayslip
};
