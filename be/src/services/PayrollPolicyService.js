const { sql } = require("../config/db");

// LẤY TẤT CẢ CHÍNH SÁCH
async function getAllPolicies() {
    const result = await sql.query("SELECT * FROM payroll_policies");
    return result.recordset;
}

// LẤY THEO ID
async function getPolicyById(id) {
    const result = await sql.query(`SELECT * FROM payroll_policies WHERE policy_id = ${id}`);
    return result.recordset[0];
}

// TẠO MỚI CHÍNH SÁCH
async function createPolicy(p) {
    await sql.query(`
        INSERT INTO payroll_policies (
            policy_id, policy_name, hourly_rate, ot_multiplier, 
            leave_paid_multiplier, leave_unpaid_multiplier, 
            rounding_rule, effective_from, effective_to, is_active
        )
        VALUES (
            ${p.policy_id}, N'${p.policy_name}', ${p.hourly_rate}, ${p.ot_multiplier}, 
            ${p.leave_paid_multiplier}, ${p.leave_unpaid_multiplier}, 
            N'${p.rounding_rule}', '${p.effective_from}', '${p.effective_to}', ${p.is_active ? 1 : 0}
        )
    `);
}

// CẬP NHẬT CHÍNH SÁCH
async function updatePolicy(id, p) {
    await sql.query(`
        UPDATE payroll_policies
        SET 
            policy_name = N'${p.policy_name}',
            hourly_rate = ${p.hourly_rate},
            ot_multiplier = ${p.ot_multiplier},
            leave_paid_multiplier = ${p.leave_paid_multiplier},
            leave_unpaid_multiplier = ${p.leave_unpaid_multiplier},
            rounding_rule = N'${p.rounding_rule}',
            effective_from = '${p.effective_from}',
            effective_to = '${p.effective_to}',
            is_active = ${p.is_active ? 1 : 0}
        WHERE policy_id = ${id}
    `);
}

// XÓA CHÍNH SÁCH
async function deletePolicy(id) {
    await sql.query(`DELETE FROM payroll_policies WHERE policy_id = ${id}`);
}

module.exports = {
    getAllPolicies,
    getPolicyById,
    createPolicy,
    updatePolicy,
    deletePolicy
};