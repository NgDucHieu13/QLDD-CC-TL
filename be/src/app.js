require('dotenv').config(); 
const express = require("express");
const cors = require("cors");
const { connectDB } = require("./config/db");

// Import Routes
const AuthRoutes = require("./routes/AuthRoutes");
const AccountRoutes = require("./routes/AccountRoutes");
const userRoutes = require("./routes/userRoutes");
const ProjectRoutes = require("./routes/ProjectRoutes");
const TaskRoutes = require("./routes/TaskRoutes");
const AssignmentRoutes = require("./routes/AssignmentRoutes");
const TimesheetRoutes = require("./routes/TimesheetRoutes");
const LeaveRoutes = require("./routes/LeaveRoutes");
const PayrollPolicyRoutes = require("./routes/PayrollPolicyRoutes");
const PayrollRunRoutes = require("./routes/PayrollRunRoutes");
const PayslipRoutes = require("./routes/PayslipRoutes");

const app = express();

// --- Middleware Cấu Hình ---
app.use(cors());
app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));

// --- Kết nối Database ---
connectDB(); 

// --- Định nghĩa Routes (Tạm thời mở công khai để test) ---
app.use("/api/auth", AuthRoutes);
app.use("/api/accounts", AccountRoutes);
app.use("/api/users", userRoutes);
app.use("/api/projects", ProjectRoutes);
app.use("/api/tasks", TaskRoutes);
app.use("/api/assignments", AssignmentRoutes);
app.use("/api/timesheets", TimesheetRoutes);
app.use("/api/leaves", LeaveRoutes);
app.use("/api/payroll-policies", PayrollPolicyRoutes);
app.use("/api/payroll-runs", PayrollRunRoutes);
app.use("/api/payslips", PayslipRoutes);

// --- Xử lý lỗi 404 (Nếu gọi sai URL) ---
app.use((req, res) => {
    res.status(404).json({ message: "API Route không tồn tại!" });
});

// --- Khởi chạy server ---
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server đang chạy tại: http://localhost:${PORT}`);
    console.log("🛠️  Chế độ: Full quyền (Development Mode)");
});