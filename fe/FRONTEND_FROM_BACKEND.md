# Danh sách frontend cần làm theo backend hiện có

Tài liệu này tổng hợp các màn hình, chức năng và API frontend cần gọi dựa trên backend hiện tại trong thư mục `be/src`.

## 1. Cấu hình chung frontend

### Việc cần làm

- Tạo cấu hình `API_BASE_URL`, ví dụ: `http://localhost:3000/api`.
- Tạo helper gọi API dùng chung.
- Tự động gắn token vào header:

```http
Authorization: Bearer <token>
```

- Xử lý lỗi chung:
  - `401`: token không hợp lệ hoặc hết hạn.
  - `403`: không có quyền truy cập.
  - `404`: sai endpoint.
  - `500`: lỗi server.

### Gợi ý service frontend

- `authService`
- `userService`
- `projectService`
- `taskService`
- `assignmentService`
- `timesheetService`
- `leaveService`
- `payrollPolicyService`
- `payrollRunService`
- `payslipService`

---

## 2. Màn hình đăng nhập

### API backend

| Chức năng | Method | Endpoint |
|---|---:|---|
| Đăng nhập | POST | `/api/auth/login` |

### Frontend cần làm

- Form đăng nhập gồm:
  - `username`
  - `password`
- Gọi API login.
- Lưu JWT token sau khi đăng nhập thành công.
- Lưu thông tin user/role nếu backend trả về.
- Điều hướng theo role:
  - `Admin`: vào dashboard quản trị.
  - `PM`: vào dashboard quản lý dự án.
  - `Employee`: vào dashboard nhân viên.
- Hiển thị lỗi đăng nhập sai.

---

## 3. Layout và phân quyền giao diện

### Frontend cần làm

- Tạo layout chính sau đăng nhập:
  - Sidebar menu.
  - Header.
  - Thông tin user đang đăng nhập.
  - Nút đăng xuất.
- Ẩn/hiện menu theo role.

### Menu gợi ý

#### Admin

- Dashboard
- Nhân viên
- Dự án
- Công việc
- Phân công
- Chấm công
- Nghỉ phép
- Chính sách lương
- Kỳ lương
- Phiếu lương

#### PM

- Dashboard
- Dự án của tôi
- Công việc
- Phân công nhân viên
- Duyệt chấm công
- Duyệt nghỉ phép

#### Employee

- Dashboard
- Công việc của tôi
- Chấm công của tôi
- Nghỉ phép của tôi
- Phiếu lương của tôi

---

## 4. Quản lý nhân viên / người dùng

### API backend

| Chức năng | Method | Endpoint |
|---|---:|---|
| Lấy danh sách người dùng | GET | `/api/users` |
| Lấy người dùng theo ID | GET | `/api/users/:id` |
| Tạo người dùng | POST | `/api/users` |
| Cập nhật người dùng | PUT | `/api/users/:id` |
| Xóa người dùng | DELETE | `/api/users/:id` |
| Tìm kiếm người dùng | GET | `/api/users/search/:keyword` |
| Lấy nhân viên đang rảnh | GET | `/api/users/available` |

### Frontend cần làm

- Trang danh sách nhân viên.
- Bảng dữ liệu hiển thị:
  - ID
  - Họ tên
  - Email
  - Số điện thoại
- Tìm kiếm nhân viên theo tên.
- Form thêm nhân viên.
- Form sửa nhân viên.
- Xác nhận trước khi xóa.
- Trang hoặc dropdown lấy danh sách nhân viên đang rảnh để phục vụ phân công.

---

## 5. Quản lý dự án

### API backend

| Chức năng | Method | Endpoint |
|---|---:|---|
| Lấy danh sách dự án | GET | `/api/projects` |
| Lấy dự án theo ID | GET | `/api/projects/:id` |
| Tạo dự án | POST | `/api/projects` |
| Cập nhật dự án | PUT | `/api/projects/:id` |
| Xóa dự án | DELETE | `/api/projects/:id` |
| Lấy dự án của PM | GET | `/api/projects/my-projects/:pmId` |
| Tìm kiếm dự án | GET | `/api/projects/search/:keyword` |

### Frontend cần làm

- Trang danh sách dự án.
- Bảng dữ liệu hiển thị:
  - Mã dự án
  - Tên dự án
  - Mô tả
  - PM phụ trách
  - Ngày bắt đầu
  - Ngày kết thúc
  - Trạng thái
- Tìm kiếm dự án theo tên.
- Form thêm dự án.
- Form sửa dự án.
- Xóa dự án.
- Trang chi tiết dự án.
- Trang `Dự án của tôi` cho PM.

### Dữ liệu form dự án

- `project_id`
- `project_name`
- `description`
- `pm_id`
- `start_date`
- `end_date`
- `status`

---

## 6. Quản lý công việc / task

### API backend

| Chức năng | Method | Endpoint |
|---|---:|---|
| Lấy danh sách task | GET | `/api/tasks` |
| Lấy task theo ID | GET | `/api/tasks/:id` |
| Tạo task | POST | `/api/tasks` |
| Cập nhật task | PUT | `/api/tasks/:id` |
| Xóa task | DELETE | `/api/tasks/:id` |
| Tìm kiếm task | GET | `/api/tasks/search/:keyword` |

### Frontend cần làm

- Trang danh sách task.
- Bảng dữ liệu hiển thị:
  - Mã task
  - Tên task
  - Dự án
  - Mô tả
  - Trạng thái
  - Số giờ ước tính
  - Ngày bắt đầu
  - Ngày kết thúc
- Tìm kiếm task theo tên.
- Form thêm task.
- Form sửa task.
- Xóa task.
- Lọc task theo project nếu cần.

### Dữ liệu form task

- `task_id`
- `project_id`
- `task_name`
- `description`
- `status`
- `estimate_hours`
- `start_date`
- `end_date`

---

## 7. Quản lý phân công

### API backend

| Chức năng | Method | Endpoint |
|---|---:|---|
| Lấy danh sách phân công | GET | `/api/assignments` |
| Lấy phân công theo ID | GET | `/api/assignments/:id` |
| Tạo phân công | POST | `/api/assignments` |
| Cập nhật phân công | PUT | `/api/assignments/:id` |
| Xóa phân công | DELETE | `/api/assignments/:id` |

### Frontend cần làm

- Trang danh sách phân công.
- Bảng dữ liệu hiển thị:
  - Mã phân công
  - Nhân viên
  - Task
  - Trạng thái
  - Ngày phân công
- Form phân công nhân viên vào task.
- Dropdown chọn nhân viên.
- Dropdown chọn task.
- Có thể dùng API `/api/users/available` để chọn nhân viên đang rảnh.
- Cập nhật trạng thái phân công.
- Xóa phân công.

---

## 8. Chấm công / timesheet

### API backend

| Chức năng | Method | Endpoint |
|---|---:|---|
| Lấy danh sách chấm công | GET | `/api/timesheets` |
| Lấy chấm công theo ID | GET | `/api/timesheets/:id` |
| Tạo chấm công | POST | `/api/timesheets` |
| Cập nhật chấm công | PUT | `/api/timesheets/:id` |
| Xóa chấm công | DELETE | `/api/timesheets/:id` |
| Duyệt chấm công | PUT | `/api/timesheets/:id/approve` |

### Frontend cần làm

- Trang danh sách chấm công cho Admin/PM.
- Trang chấm công cá nhân cho Employee.
- Form tạo chấm công gồm:
  - Nhân viên
  - Task
  - Ngày làm việc
  - Số giờ làm
  - Trạng thái
  - Người duyệt
- Form sửa chấm công.
- Xóa chấm công.
- Nút duyệt chấm công.
- Hiển thị người duyệt nếu có.
- Lọc theo nhân viên, ngày, trạng thái nếu cần.

### Dữ liệu form timesheet

- `timesheet_id`
- `id_user`
- `task_id`
- `work_date`
- `work_hours`
- `status`
- `approved_by`

### Lưu ý

Backend service có hàm `getMyTimesheets(id_user)` nhưng hiện route chưa expose endpoint riêng. Frontend tạm thời có thể lọc từ danh sách chung hoặc cần bổ sung endpoint backend.

---

## 9. Nghỉ phép

### API backend

| Chức năng | Method | Endpoint |
|---|---:|---|
| Lấy danh sách đơn nghỉ phép | GET | `/api/leaves` |
| Lấy đơn nghỉ phép theo ID | GET | `/api/leaves/:id` |
| Tạo đơn nghỉ phép | POST | `/api/leaves` |
| Cập nhật đơn nghỉ phép | PUT | `/api/leaves/:id` |
| Xóa đơn nghỉ phép | DELETE | `/api/leaves/:id` |
| Duyệt nghỉ phép | PUT | `/api/leaves/:id/approve` |

### Frontend cần làm

- Trang danh sách đơn nghỉ phép cho Admin/PM.
- Trang nghỉ phép của tôi cho Employee.
- Form tạo đơn nghỉ phép gồm:
  - Nhân viên
  - Loại nghỉ phép
  - Từ ngày
  - Đến ngày
  - Số giờ nghỉ
  - Lý do
  - Trạng thái
  - Người duyệt
- Form sửa đơn nghỉ phép.
- Xóa đơn nghỉ phép.
- Nút duyệt nghỉ phép.
- Lọc theo nhân viên, trạng thái, khoảng ngày.

### Dữ liệu form leave

- `leave_id`
- `id_user`
- `leave_type`
- `from_date`
- `to_date`
- `leave_hours`
- `status`
- `approved_by`
- `reason`

### Lưu ý

Backend service có hàm `getMyLeaves(id_user)` nhưng hiện route chưa expose endpoint riêng. Frontend tạm thời có thể lọc từ danh sách chung hoặc cần bổ sung endpoint backend.

---

## 10. Chính sách lương

### API backend

| Chức năng | Method | Endpoint |
|---|---:|---|
| Lấy danh sách chính sách lương | GET | `/api/payroll-policies` |
| Lấy chính sách lương theo ID | GET | `/api/payroll-policies/:id` |
| Tạo chính sách lương | POST | `/api/payroll-policies` |
| Cập nhật chính sách lương | PUT | `/api/payroll-policies/:id` |
| Xóa chính sách lương | DELETE | `/api/payroll-policies/:id` |

### Frontend cần làm

- Trang danh sách chính sách lương.
- Form thêm chính sách lương.
- Form sửa chính sách lương.
- Xóa chính sách lương.
- Trang chi tiết chính sách lương.

### Lưu ý

Route backend hiện chưa gắn `verifyToken`, nhưng frontend vẫn nên thiết kế chỉ Admin được truy cập màn hình này.

---

## 11. Kỳ lương / payroll run

### API backend

| Chức năng | Method | Endpoint |
|---|---:|---|
| Lấy danh sách kỳ lương | GET | `/api/payroll-runs` |
| Lấy kỳ lương theo ID | GET | `/api/payroll-runs/:id` |
| Tạo kỳ lương | POST | `/api/payroll-runs` |
| Cập nhật kỳ lương | PUT | `/api/payroll-runs/:id` |
| Xóa kỳ lương | DELETE | `/api/payroll-runs/:id` |

### Frontend cần làm

- Trang danh sách kỳ lương.
- Form tạo kỳ lương.
- Form sửa kỳ lương.
- Xóa kỳ lương.
- Hiển thị trạng thái kỳ lương.
- Chỉ Admin được truy cập.

### Dữ liệu form payroll run

- `payroll_run_id`
- `run_name`
- `period_from`
- `period_to`
- `status`
- `policy_id`
- `locked_at`

---

## 12. Phiếu lương / payslip

### API backend

| Chức năng | Method | Endpoint |
|---|---:|---|
| Lấy danh sách phiếu lương | GET | `/api/payslips` |
| Lấy phiếu lương theo ID | GET | `/api/payslips/:id` |
| Tạo phiếu lương | POST | `/api/payslips` |
| Cập nhật phiếu lương | PUT | `/api/payslips/:id` |
| Xóa phiếu lương | DELETE | `/api/payslips/:id` |

### Frontend cần làm

- Trang danh sách phiếu lương cho Admin.
- Trang phiếu lương của tôi cho Employee.
- Trang chi tiết phiếu lương.
- Form tạo phiếu lương.
- Form sửa phiếu lương.
- Xóa phiếu lương.
- Hiển thị các trường:
  - Tổng giờ làm
  - Tổng giờ OT
  - Tổng giờ nghỉ
  - Lương gross
  - Khấu trừ
  - Lương net
  - Đường dẫn PDF nếu có

### Dữ liệu form payslip

- `payslip_id`
- `payroll_run_id`
- `id_user`
- `total_work_hours`
- `total_ot_hours`
- `total_leave_hours`
- `gross_salary`
- `deductions`
- `net_salary`
- `pdf_path`

### Lưu ý

Backend service có hàm `getMyPayslips(id_user)` nhưng hiện route chưa expose endpoint riêng. Frontend tạm thời có thể lọc từ danh sách chung hoặc cần bổ sung endpoint backend.

---

## 13. Dashboard cần làm

### Dashboard Admin

- Tổng số nhân viên.
- Tổng số dự án.
- Tổng số task.
- Số đơn nghỉ phép chờ duyệt.
- Số timesheet chờ duyệt.
- Kỳ lương hiện tại.

### Dashboard PM

- Tổng số dự án đang quản lý.
- Tổng số task trong dự án.
- Số nhân viên đang tham gia dự án.
- Timesheet chờ duyệt.
- Nghỉ phép chờ duyệt.

### Dashboard Employee

- Task đang làm.
- Tổng giờ làm gần đây.

- Đơn nghỉ phép gần đây.
- Phiếu lương gần nhất.

---

## 14. Các route frontend gợi ý

| Trang | Route frontend |
|---|---|
| Đăng nhập | `/login` |
| Dashboard | `/dashboard` |
| Nhân viên | `/users` |
| Dự án | `/projects` |
| Dự án của tôi | `/my-projects` |
| Task | `/tasks` |
| Task của tôi | `/my-tasks` |
| Phân công | `/assignments` |
| Chấm công | `/timesheets` |
| Chấm công của tôi | `/my-timesheets` |
| Nghỉ phép | `/leaves` |
| Nghỉ phép của tôi | `/my-leaves` |
| Chính sách lương | `/payroll-policies` |
| Kỳ lương | `/payroll-runs` |
| Phiếu lương | `/payslips` |
| Phiếu lương của tôi | `/my-payslips` |

---

## 15. Các endpoint backend nên bổ sung để frontend dễ làm hơn

Các service backend đã có logic nhưng route chưa expose đầy đủ. Nên cân nhắc bổ sung:

| Mục đích | Endpoint gợi ý |
|---|---|
| Lấy task của nhân viên | `GET /api/tasks/my-tasks/:userId` |
| Lấy project được gán cho nhân viên | `GET /api/projects/assigned/:userId` |
| Lấy timesheet của nhân viên | `GET /api/timesheets/my/:userId` |
| Lấy nghỉ phép của nhân viên | `GET /api/leaves/my/:userId` |
| Lấy phiếu lương của nhân viên | `GET /api/payslips/my/:userId` |

---

## 16. Thứ tự ưu tiên triển khai frontend

### Giai đoạn 1: Nền tảng

- Login.
- Lưu token.
- Layout chính.
- Route guard theo đăng nhập.
- Service gọi API dùng chung.

### Giai đoạn 2: CRUD cơ bản

- Users.
- Projects.
- Tasks.
- Assignments.

### Giai đoạn 3: Nghiệp vụ nhân sự

- Timesheets.
- Leaves.
- Duyệt timesheet.
- Duyệt nghỉ phép.

### Giai đoạn 4: Lương

- Payroll policies.
- Payroll runs.
- Payslips.

### Giai đoạn 5: Dashboard và phân quyền chi tiết

- Dashboard Admin.
- Dashboard PM.
- Dashboard Employee.
- Ẩn/hiện menu và action theo role.
