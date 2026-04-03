# 🏢 ECMS — Enterprise Company Management System

![ECMS Banner](https://img.shields.io/badge/ECMS-v2.0.0-2563eb?style=for-the-badge&logo=react)
![React](https://img.shields.io/badge/React-18-61dafb?style=flat-square&logo=react)
![Vite](https://img.shields.io/badge/Vite-5-646cff?style=flat-square&logo=vite)
![Flask](https://img.shields.io/badge/Flask-3.0-000000?style=flat-square&logo=flask)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479a1?style=flat-square&logo=mysql)

> A complete full-stack Enterprise Company Management System to manage employees, departments, attendance, salary, projects and leave — with role-based access control.

🔗 **Live Demo:** [ecms.vercel.app](https://ecms.vercel.app)

---

## 🔑 Demo Login

| Role | Email | Password |
|---|---|---|
| 👑 Admin | admin@ecms.com | admin123 |
| 👤 Employee | arjun@ecms.com | emp123 |

---

## ✅ Modules

| # | Module | Admin | Employee |
|---|---|---|---|
| 1 | 📊 Dashboard | Full stats + charts | Own stats |
| 2 | 👨‍💼 Employee Management | Add/Edit/Delete | View |
| 3 | 🏢 Department Management | Add/Edit/Delete | View |
| 4 | 📅 Attendance | Mark all employees | Mark own |
| 5 | 💰 Salary + Payslip | All employees | Own payslip |
| 6 | 📋 Project Tracking | Add/Edit/Delete | View |
| 7 | 🏖️ Leave Management | Approve/Reject | Apply |
| 8 | 📈 Reports & Analytics | Full access + CSV export | — |
| 9 | ⚙️ Settings | Profile + System info | Profile only |

---

## 🛠️ Tech Stack

**Frontend:** React 18 · Vite · Recharts · DM Sans + Space Grotesk fonts

**Backend:** Python · Flask · SQLAlchemy · Flask-CORS

**Database:** MySQL 8.0

---

## 🚀 Run Locally

```bash
# 1. Clone the repo
git clone https://github.com/aravindhanselvi/ECMS.git
cd ECMS

# 2. Install frontend dependencies
npm install

# 3. Start development server
npm run dev
# → Opens at http://localhost:5173
```

### Backend (Optional — frontend works standalone with seed data)

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Setup MySQL
mysql -u root -p < schema.sql

# Edit database URL in app.py, then:
python app.py
# → Starts at http://localhost:5000
```

---

## ☁️ Deploy on Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Follow prompts:
# Framework: Vite
# Build Command: npm run build
# Output Directory: dist
```

Or connect GitHub repo directly on [vercel.com](https://vercel.com) → Import → Deploy.

---

## 💡 Salary Formula

```
Gross     = Basic + HRA(40%) + DA(10%) + TA(5%)
Deductions= PF(12%) + ESI(0.75%) + Tax(5%) + LOP Deduction
Net       = Gross − Deductions
```

---

## 🗃️ Database Tables

```
departments    → id, name, head, budget
employees      → id, name, email, dept_id, salary, role, join_date, status
attendance     → id, employee_id, date, status
leaves         → id, employee_id, leave_type, from/to date, status
projects       → id, name, dept_id, lead, deadline, status, progress
salary_records → id, employee_id, month, basic, hra, da, pf, net_salary
```

---

## 📁 Project Structure

```
ECMS/
├── src/
│   ├── App.jsx          ← Main React application (all 8 modules)
│   └── main.jsx         ← React entry point
├── public/
│   └── favicon.svg
├── backend/
│   ├── app.py           ← Flask REST API
│   ├── schema.sql       ← MySQL schema + seed data
│   └── requirements.txt
├── index.html
├── package.json
├── vite.config.js
├── vercel.json
└── README.md
```

---

*Built with ❤️ using React.js · Flask · MySQL*
