const { sql } = require("../config/db");

async function getAllPayrollRuns() {
    const result = await sql.query("SELECT * FROM payroll_runs");
    return result.recordset;
}

async function getPayrollRunById(id) {
    const result = await sql.query(`SELECT * FROM payroll_runs WHERE payroll_run_id = ${id}`);
    return result.recordset[0];
}

async function createPayrollRun(data) {
    await sql.query(`
        INSERT INTO payroll_runs (payroll_run_id, run_name, period_from, period_to, status, policy_id, locked_at)
        VALUES (
            ${data.payroll_run_id}, 
            N'${data.run_name}', 
            '${data.period_from}', 
            '${data.period_to}', 
            N'${data.status}', 
            ${data.policy_id}, 
            ${data.locked_at ? `'${data.locked_at}'` : 'NULL'}
        )
    `);
}

async function updatePayrollRun(id, data) {
    await sql.query(`
        UPDATE payroll_runs
        SET 
            run_name = N'${data.run_name}',
            period_from = '${data.period_from}',
            period_to = '${data.period_to}',
            status = N'${data.status}',
            policy_id = ${data.policy_id},
            locked_at = ${data.locked_at ? `'${data.locked_at}'` : 'NULL'}
        WHERE payroll_run_id = ${id}
    `);
}

async function deletePayrollRun(id) {
    await sql.query(`DELETE FROM payroll_runs WHERE payroll_run_id = ${id}`);
}

module.exports = {
    getAllPayrollRuns,
    getPayrollRunById,
    createPayrollRun,
    updatePayrollRun,
    deletePayrollRun
};
