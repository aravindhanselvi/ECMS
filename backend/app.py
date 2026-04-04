"""
ECMS - Enterprise Company Management System
Flask Backend API
Author: ECMS Team
"""

from flask import Flask, jsonify, request, session
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from functools import wraps
import os
import hashlib
from datetime import date

app = Flask(__name__)
CORS(app, supports_credentials=True)

# ── Configuration ──────────────────────────────────────────────
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'ecms-secret-key-2025')
basedir = os.path.abspath(os.path.dirname(__file__))
db_url = os.environ.get('DATABASE_URL')
if db_url and db_url.startswith("postgres://"):
    db_url = db_url.replace("postgres://", "postgresql://", 1)
app.config['SQLALCHEMY_DATABASE_URI'] = db_url or 'sqlite:///' + os.path.join(basedir, 'ecms.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SESSION_TYPE'] = 'filesystem'

db = SQLAlchemy(app)


# ══════════════════════════════════════════════════════════════
#  DATABASE MODELS
# ══════════════════════════════════════════════════════════════

class Department(db.Model):
    __tablename__ = 'departments'
    id            = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name          = db.Column(db.String(100), nullable=False, unique=True)
    head          = db.Column(db.String(100))
    budget        = db.Column(db.Numeric(12, 2), default=0)
    created_at    = db.Column(db.DateTime, server_default=db.func.now())
    employees     = db.relationship('Employee', backref='department', lazy=True)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'head': self.head,
            'budget': float(self.budget),
            'employee_count': len(self.employees)
        }


class Employee(db.Model):
    __tablename__ = 'employees'
    id          = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name        = db.Column(db.String(100), nullable=False)
    email       = db.Column(db.String(150), nullable=False, unique=True)
    phone       = db.Column(db.String(20))
    password    = db.Column(db.String(255), nullable=False)
    dept_id     = db.Column(db.Integer, db.ForeignKey('departments.id'), nullable=False)
    salary      = db.Column(db.Numeric(12, 2), nullable=False, default=0)
    role        = db.Column(db.String(100))
    join_date   = db.Column(db.Date)
    status      = db.Column(db.Enum('Active', 'Inactive', 'On Leave'), default='Active')
    is_admin    = db.Column(db.Boolean, default=False)
    created_at  = db.Column(db.DateTime, server_default=db.func.now())

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'phone': self.phone,
            'dept_id': self.dept_id,
            'dept_name': self.department.name if self.department else None,
            'salary': float(self.salary),
            'role': self.role,
            'join_date': str(self.join_date) if self.join_date else None,
            'status': self.status,
            'is_admin': self.is_admin
        }


class Attendance(db.Model):
    __tablename__ = 'attendance'
    id          = db.Column(db.Integer, primary_key=True, autoincrement=True)
    employee_id = db.Column(db.Integer, db.ForeignKey('employees.id'), nullable=False)
    date        = db.Column(db.Date, nullable=False)
    status      = db.Column(db.Enum('Present', 'Absent', 'On Leave', 'Holiday'), nullable=False)
    marked_by   = db.Column(db.Integer, db.ForeignKey('employees.id'))
    created_at  = db.Column(db.DateTime, server_default=db.func.now())
    __table_args__ = (db.UniqueConstraint('employee_id', 'date', name='unique_att'),)

    def to_dict(self):
        return {
            'id': self.id,
            'employee_id': self.employee_id,
            'date': str(self.date),
            'status': self.status
        }


class Leave(db.Model):
    __tablename__ = 'leaves'
    id          = db.Column(db.Integer, primary_key=True, autoincrement=True)
    employee_id = db.Column(db.Integer, db.ForeignKey('employees.id'), nullable=False)
    leave_type  = db.Column(db.Enum('Casual', 'Medical', 'Earned', 'Maternity', 'Paternity', 'Study'), nullable=False)
    from_date   = db.Column(db.Date, nullable=False)
    to_date     = db.Column(db.Date, nullable=False)
    days        = db.Column(db.Integer, nullable=False)
    reason      = db.Column(db.Text)
    status      = db.Column(db.Enum('Pending', 'Approved', 'Rejected'), default='Pending')
    applied_on  = db.Column(db.Date, server_default=db.func.current_date())
    approved_by = db.Column(db.Integer, db.ForeignKey('employees.id'))

    def to_dict(self):
        return {
            'id': self.id,
            'employee_id': self.employee_id,
            'leave_type': self.leave_type,
            'from_date': str(self.from_date),
            'to_date': str(self.to_date),
            'days': self.days,
            'reason': self.reason,
            'status': self.status,
            'applied_on': str(self.applied_on)
        }


class Project(db.Model):
    __tablename__ = 'projects'
    id          = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name        = db.Column(db.String(150), nullable=False)
    dept_id     = db.Column(db.Integer, db.ForeignKey('departments.id'))
    lead        = db.Column(db.String(100))
    deadline    = db.Column(db.Date)
    status      = db.Column(db.Enum('Planning', 'In Progress', 'Completed', 'On Hold'), default='Planning')
    progress    = db.Column(db.Integer, default=0)
    description = db.Column(db.Text)
    created_at  = db.Column(db.DateTime, server_default=db.func.now())

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'dept_id': self.dept_id,
            'lead': self.lead,
            'deadline': str(self.deadline) if self.deadline else None,
            'status': self.status,
            'progress': self.progress,
            'description': self.description
        }


class Salary(db.Model):
    __tablename__ = 'salary_records'
    id          = db.Column(db.Integer, primary_key=True, autoincrement=True)
    employee_id = db.Column(db.Integer, db.ForeignKey('employees.id'), nullable=False)
    month       = db.Column(db.String(7), nullable=False)   # e.g. "2025-07"
    basic       = db.Column(db.Numeric(12, 2))
    hra         = db.Column(db.Numeric(12, 2))
    da          = db.Column(db.Numeric(12, 2))
    ta          = db.Column(db.Numeric(12, 2))
    pf          = db.Column(db.Numeric(12, 2))
    esi         = db.Column(db.Numeric(12, 2))
    tax         = db.Column(db.Numeric(12, 2))
    deduction   = db.Column(db.Numeric(12, 2))
    net_salary  = db.Column(db.Numeric(12, 2))
    generated_on= db.Column(db.DateTime, server_default=db.func.now())
    __table_args__ = (db.UniqueConstraint('employee_id', 'month', name='unique_sal'),)

    def to_dict(self):
        return {
            'id': self.id,
            'employee_id': self.employee_id,
            'month': self.month,
            'basic': float(self.basic),
            'hra': float(self.hra),
            'da': float(self.da),
            'ta': float(self.ta),
            'pf': float(self.pf),
            'esi': float(self.esi),
            'tax': float(self.tax),
            'deduction': float(self.deduction),
            'net_salary': float(self.net_salary)
        }


# ══════════════════════════════════════════════════════════════
#  HELPERS
# ══════════════════════════════════════════════════════════════

def hash_password(pwd):
    return hashlib.sha256(pwd.encode()).hexdigest()

def require_login(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'error': 'Unauthorized. Please login.'}), 401
        return f(*args, **kwargs)
    return decorated

def require_admin(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'error': 'Unauthorized'}), 401
        emp = Employee.query.get(session['user_id'])
        if not emp or not emp.is_admin:
            return jsonify({'error': 'Admin access required'}), 403
        return f(*args, **kwargs)
    return decorated


# ══════════════════════════════════════════════════════════════
#  AUTH ROUTES
# ══════════════════════════════════════════════════════════════

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    email    = data.get('email', '').strip()
    password = data.get('password', '')
    emp = Employee.query.filter_by(email=email).first()
    if emp and emp.password == hash_password(password):
        session['user_id'] = emp.id
        session['is_admin'] = emp.is_admin
        return jsonify({'success': True, 'user': emp.to_dict()})
    return jsonify({'error': 'Invalid email or password'}), 401


@app.route('/api/auth/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify({'success': True})


@app.route('/api/auth/me', methods=['GET'])
@require_login
def me():
    emp = Employee.query.get(session['user_id'])
    return jsonify(emp.to_dict())


# ══════════════════════════════════════════════════════════════
#  EMPLOYEE ROUTES
# ══════════════════════════════════════════════════════════════

@app.route('/api/employees', methods=['GET'])
@require_login
def get_employees():
    employees = Employee.query.all()
    return jsonify([e.to_dict() for e in employees])


@app.route('/api/employees/<int:emp_id>', methods=['GET'])
@require_login
def get_employee(emp_id):
    emp = Employee.query.get_or_404(emp_id)
    return jsonify(emp.to_dict())


@app.route('/api/employees', methods=['POST'])
@require_admin
def create_employee():
    data = request.get_json()
    if Employee.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Email already exists'}), 400
    emp = Employee(
        name      = data['name'],
        email     = data['email'],
        phone     = data.get('phone'),
        password  = hash_password(data.get('password', 'emp123')),
        dept_id   = data['dept_id'],
        salary    = data['salary'],
        role      = data.get('role'),
        join_date = data.get('join_date'),
        status    = data.get('status', 'Active'),
        is_admin  = data.get('is_admin', False)
    )
    db.session.add(emp)
    db.session.commit()
    return jsonify(emp.to_dict()), 201


@app.route('/api/employees/<int:emp_id>', methods=['PUT'])
@require_login
def update_employee(emp_id):
    emp = Employee.query.get_or_404(emp_id)
    # Employee can only update own profile; admin can update any
    if not session.get('is_admin') and session['user_id'] != emp_id:
        return jsonify({'error': 'Forbidden'}), 403
    data = request.get_json()
    for field in ['name', 'phone', 'role', 'status']:
        if field in data:
            setattr(emp, field, data[field])
    if session.get('is_admin'):
        for field in ['dept_id', 'salary', 'join_date']:
            if field in data:
                setattr(emp, field, data[field])
    db.session.commit()
    return jsonify(emp.to_dict())


@app.route('/api/employees/<int:emp_id>', methods=['DELETE'])
@require_admin
def delete_employee(emp_id):
    emp = Employee.query.get_or_404(emp_id)
    db.session.delete(emp)
    db.session.commit()
    return jsonify({'success': True, 'message': 'Employee deleted'})


# ══════════════════════════════════════════════════════════════
#  DEPARTMENT ROUTES
# ══════════════════════════════════════════════════════════════

@app.route('/api/departments', methods=['GET'])
@require_login
def get_departments():
    depts = Department.query.all()
    return jsonify([d.to_dict() for d in depts])


@app.route('/api/departments', methods=['POST'])
@require_admin
def create_department():
    data = request.get_json()
    dept = Department(name=data['name'], head=data.get('head'), budget=data.get('budget', 0))
    db.session.add(dept)
    db.session.commit()
    return jsonify(dept.to_dict()), 201


@app.route('/api/departments/<int:dept_id>', methods=['PUT'])
@require_admin
def update_department(dept_id):
    dept = Department.query.get_or_404(dept_id)
    data = request.get_json()
    for field in ['name', 'head', 'budget']:
        if field in data:
            setattr(dept, field, data[field])
    db.session.commit()
    return jsonify(dept.to_dict())


@app.route('/api/departments/<int:dept_id>', methods=['DELETE'])
@require_admin
def delete_department(dept_id):
    dept = Department.query.get_or_404(dept_id)
    if dept.employees:
        return jsonify({'error': 'Cannot delete: employees exist in this department'}), 400
    db.session.delete(dept)
    db.session.commit()
    return jsonify({'success': True})


# ══════════════════════════════════════════════════════════════
#  ATTENDANCE ROUTES
# ══════════════════════════════════════════════════════════════

@app.route('/api/attendance', methods=['GET'])
@require_login
def get_attendance():
    date    = request.args.get('date')
    emp_id  = request.args.get('employee_id')
    month   = request.args.get('month')   # e.g. "2025-07"
    query   = Attendance.query
    if date:
        query = query.filter_by(date=date)
    if emp_id:
        query = query.filter_by(employee_id=emp_id)
    if month:
        query = query.filter(Attendance.date.like(f"{month}%"))
    records = query.all()
    return jsonify([r.to_dict() for r in records])


@app.route('/api/attendance', methods=['POST'])
@require_login
def mark_attendance():
    data    = request.get_json()
    emp_id  = data['employee_id']
    date    = data['date']
    status  = data['status']
    # Employee can only mark own attendance for today
    if not session.get('is_admin') and session['user_id'] != emp_id:
        return jsonify({'error': 'Forbidden'}), 403
    existing = Attendance.query.filter_by(employee_id=emp_id, date=date).first()
    if existing:
        existing.status = status
    else:
        record = Attendance(employee_id=emp_id, date=date, status=status, marked_by=session['user_id'])
        db.session.add(record)
    db.session.commit()
    return jsonify({'success': True, 'status': status})


# ══════════════════════════════════════════════════════════════
#  LEAVE ROUTES
# ══════════════════════════════════════════════════════════════

@app.route('/api/leaves', methods=['GET'])
@require_login
def get_leaves():
    if session.get('is_admin'):
        leaves = Leave.query.all()
    else:
        leaves = Leave.query.filter_by(employee_id=session['user_id']).all()
    return jsonify([l.to_dict() for l in leaves])


@app.route('/api/leaves', methods=['POST'])
@require_login
def apply_leave():
    data = request.get_json()
    from datetime import date as dt
    fd   = dt.fromisoformat(data['from_date'])
    td   = dt.fromisoformat(data['to_date'])
    days = (td - fd).days + 1
    leave = Leave(
        employee_id = session['user_id'],
        leave_type  = data['leave_type'],
        from_date   = data['from_date'],
        to_date     = data['to_date'],
        days        = days,
        reason      = data.get('reason'),
        status      = 'Pending'
    )
    db.session.add(leave)
    db.session.commit()
    return jsonify(leave.to_dict()), 201


@app.route('/api/leaves/<int:leave_id>', methods=['PUT'])
@require_admin
def update_leave(leave_id):
    leave  = Leave.query.get_or_404(leave_id)
    data   = request.get_json()
    status = data.get('status')
    if status not in ('Approved', 'Rejected', 'Pending'):
        return jsonify({'error': 'Invalid status'}), 400
    leave.status      = status
    leave.approved_by = session['user_id']
    db.session.commit()
    return jsonify(leave.to_dict())


# ══════════════════════════════════════════════════════════════
#  PROJECT ROUTES
# ══════════════════════════════════════════════════════════════

@app.route('/api/projects', methods=['GET'])
@require_login
def get_projects():
    projects = Project.query.all()
    return jsonify([p.to_dict() for p in projects])


@app.route('/api/projects', methods=['POST'])
@require_admin
def create_project():
    data    = request.get_json()
    project = Project(
        name        = data['name'],
        dept_id     = data.get('dept_id'),
        lead        = data.get('lead'),
        deadline    = data.get('deadline'),
        status      = data.get('status', 'Planning'),
        progress    = data.get('progress', 0),
        description = data.get('description')
    )
    db.session.add(project)
    db.session.commit()
    return jsonify(project.to_dict()), 201


@app.route('/api/projects/<int:proj_id>', methods=['PUT'])
@require_admin
def update_project(proj_id):
    project = Project.query.get_or_404(proj_id)
    data    = request.get_json()
    for field in ['name', 'dept_id', 'lead', 'deadline', 'status', 'progress', 'description']:
        if field in data:
            setattr(project, field, data[field])
    db.session.commit()
    return jsonify(project.to_dict())


@app.route('/api/projects/<int:proj_id>', methods=['DELETE'])
@require_admin
def delete_project(proj_id):
    project = Project.query.get_or_404(proj_id)
    db.session.delete(project)
    db.session.commit()
    return jsonify({'success': True})


# ══════════════════════════════════════════════════════════════
#  SALARY ROUTES
# ══════════════════════════════════════════════════════════════

@app.route('/api/salary', methods=['GET'])
@require_login
def get_salary():
    month = request.args.get('month')
    if session.get('is_admin'):
        query = Salary.query
    else:
        query = Salary.query.filter_by(employee_id=session['user_id'])
    if month:
        query = query.filter_by(month=month)
    return jsonify([s.to_dict() for s in query.all()])


@app.route('/api/salary/generate', methods=['POST'])
@require_admin
def generate_salary():
    """Calculate and store salary for all employees for a given month."""
    data         = request.get_json()
    month        = data['month']           # "2025-07"
    working_days = data.get('working_days', 26)

    from datetime import date as dt
    employees = Employee.query.filter_by(status='Active').all()
    generated = []

    for emp in employees:
        # Count present days
        att = Attendance.query.filter(
            Attendance.employee_id == emp.id,
            Attendance.date.like(f"{month}%"),
            Attendance.status == 'Present'
        ).count()
        absent = Attendance.query.filter(
            Attendance.employee_id == emp.id,
            Attendance.date.like(f"{month}%"),
            Attendance.status == 'Absent'
        ).count()

        basic      = float(emp.salary)
        hra        = round(basic * 0.40, 2)
        da         = round(basic * 0.10, 2)
        ta         = round(basic * 0.05, 2)
        pf         = round(basic * 0.12, 2)
        esi        = round(basic * 0.0075, 2)
        tax        = round(basic * 0.05, 2)
        deduction  = round((absent / working_days) * basic, 2)
        net        = round(basic + hra + da + ta - pf - esi - tax - deduction, 2)

        existing = Salary.query.filter_by(employee_id=emp.id, month=month).first()
        if existing:
            existing.basic     = basic
            existing.hra       = hra; existing.da = da; existing.ta = ta
            existing.pf        = pf;  existing.esi = esi; existing.tax = tax
            existing.deduction = deduction; existing.net_salary = net
        else:
            sal = Salary(employee_id=emp.id, month=month, basic=basic, hra=hra, da=da, ta=ta,
                         pf=pf, esi=esi, tax=tax, deduction=deduction, net_salary=net)
            db.session.add(sal)
        generated.append({'employee_id': emp.id, 'name': emp.name, 'net_salary': net})

    db.session.commit()
    return jsonify({'success': True, 'month': month, 'records': len(generated), 'details': generated})


# ══════════════════════════════════════════════════════════════
#  DASHBOARD / REPORTS
# ══════════════════════════════════════════════════════════════

@app.route('/api/dashboard', methods=['GET'])
@require_login
def dashboard():
    from datetime import date as dt
    today      = str(dt.today())
    total_emp  = Employee.query.count()
    total_dept = Department.query.count()
    present    = Attendance.query.filter_by(date=today, status='Present').count()
    absent     = Attendance.query.filter_by(date=today, status='Absent').count()
    pending_lv = Leave.query.filter_by(status='Pending').count()
    active_pr  = Project.query.filter_by(status='In Progress').count()
    total_sal  = db.session.query(db.func.sum(Employee.salary)).scalar() or 0
    return jsonify({
        'total_employees':  total_emp,
        'total_departments':total_dept,
        'present_today':    present,
        'absent_today':     absent,
        'pending_leaves':   pending_lv,
        'active_projects':  active_pr,
        'monthly_payroll':  float(total_sal)
    })


# ══════════════════════════════════════════════════════════════
#  HEALTH CHECK
# ══════════════════════════════════════════════════════════════

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'OK', 'system': 'ECMS', 'version': '2.0.0'})


# ══════════════════════════════════════════════════════════════
#  ERROR HANDLERS
# ══════════════════════════════════════════════════════════════

@app.errorhandler(404)
def not_found(e):
    return jsonify({'error': 'Resource not found'}), 404

@app.errorhandler(500)
def server_error(e):
    return jsonify({'error': 'Internal server error'}), 500


# ══════════════════════════════════════════════════════════════
#  ENTRY POINT
# ══════════════════════════════════════════════════════════════

def seed_database():
    if Department.query.count() > 0:
        return
    print("🌱 Seeding database with sample data...")
    # Departments
    d1 = Department(name='Engineering', head='Arjun Sharma', budget=500000.00)
    d2 = Department(name='Human Resources', head='Priya Nair', budget=200000.00)
    d3 = Department(name='Finance', head='Karthik Raj', budget=300000.00)
    d4 = Department(name='Marketing', head='Sneha Patel', budget=250000.00)
    db.session.add_all([d1, d2, d3, d4])
    db.session.commit()

    # Admin
    admin = Employee(name='Admin User', email='admin@ecms.com', phone='9000000000', password=hash_password('admin123'), dept_id=d1.id, salary=100000.00, role='System Administrator', join_date=date.fromisoformat('2020-01-01'), status='Active', is_admin=True)
    db.session.add(admin)

    # Employees
    e1 = Employee(name='Arjun Sharma', email='arjun@ecms.com', phone='9876543210', password=hash_password('emp123'), dept_id=d1.id, salary=85000.00, role='Senior Developer', join_date=date.fromisoformat('2022-01-15'), status='Active', is_admin=False)
    e2 = Employee(name='Priya Nair', email='priya@ecms.com', phone='9876543211', password=hash_password('emp123'), dept_id=d2.id, salary=75000.00, role='HR Manager', join_date=date.fromisoformat('2021-06-01'), status='Active', is_admin=False)
    e3 = Employee(name='Karthik Raj', email='karthik@ecms.com', phone='9876543212', password=hash_password('emp123'), dept_id=d3.id, salary=90000.00, role='Finance Lead', join_date=date.fromisoformat('2020-03-10'), status='Active', is_admin=False)
    e4 = Employee(name='Sneha Patel', email='sneha@ecms.com', phone='9876543213', password=hash_password('emp123'), dept_id=d4.id, salary=70000.00, role='Marketing Head', join_date=date.fromisoformat('2022-09-20'), status='Active', is_admin=False)
    e5 = Employee(name='Rohit Kumar', email='rohit@ecms.com', phone='9876543214', password=hash_password('emp123'), dept_id=d1.id, salary=65000.00, role='Frontend Developer', join_date=date.fromisoformat('2023-02-14'), status='Active', is_admin=False)
    e6 = Employee(name='Divya Menon', email='divya@ecms.com', phone='9876543215', password=hash_password('emp123'), dept_id=d1.id, salary=68000.00, role='Backend Developer', join_date=date.fromisoformat('2023-05-01'), status='Active', is_admin=False)
    db.session.add_all([e1, e2, e3, e4, e5, e6])
    db.session.commit()

    # Projects
    p1 = Project(name='ECMS v2.0', dept_id=d1.id, lead='Arjun Sharma', deadline=date.fromisoformat('2025-12-31'), status='In Progress', progress=65, description='')
    p2 = Project(name='HR Portal Revamp', dept_id=d2.id, lead='Priya Nair', deadline=date.fromisoformat('2025-09-30'), status='Planning', progress=20, description='')
    db.session.add_all([p1, p2])
    db.session.commit()
    print("✅  Seed data completely inserted.")

if __name__ == '__main__':
    with app.app_context():
        db.create_all()         # Creates all tables if they don't exist
        print("✅  ECMS database tables created.")
        seed_database()
    app.run(debug=True, host='0.0.0.0', port=5000)
