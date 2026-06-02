from datetime import datetime
from typing import List
import os

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func, case
from sqlalchemy.orm import Session
from passlib.context import CryptContext

from database import Base, engine, get_db, SessionLocal
from models import User, Job, Application, TimelineEvent, ActivityLog
from schemas import (
    UserOut,
    UserCreate,
    LoginRequest,
    StudentUpdate,
    TPOUpdateUser,
    JobOut,
    JobCreate,
    ApplicationOut,
    ApplicationCreate,
    TimelineOut,
    ActivityOut,
    AnalyticsOut,
)
from seed_data import seed

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# ---------------------------------------------------------------------------
# App + middleware
# ---------------------------------------------------------------------------
app = FastAPI(title="CareerDock API", version="1.0.0")

allowed_origins = os.getenv("ALLOWED_ORIGINS", "*").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# DB setup + seeding
# ---------------------------------------------------------------------------
Base.metadata.create_all(bind=engine)
with SessionLocal() as db:
    seed(db)


def _skills_from_str(skills: str | None) -> List[str]:
    return [s for s in (skills or "").split(",") if s.strip()]


def _skills_to_str(skills: List[str]) -> str:
    return ",".join([s.strip() for s in skills if s.strip()])


def _user_out(user: User) -> UserOut:
    return UserOut(
        id=user.id,
        role=user.role,
        reg_no=user.reg_no,
        email=user.email,
        password=user.password_hash,
        name=user.name,
        cgpa=user.cgpa,
        branch=user.branch,
        year=user.year,
        phone=user.phone,
        city=user.city,
        skills=_skills_from_str(user.skills),
        seeking=user.seeking,
        placed=user.placed,
        company=user.company,
        offer_type=user.offer_type,
    )


def _job_out(job: Job) -> JobOut:
    return JobOut(
        id=job.id,
        company=job.company,
        role=job.role,
        package=job.package,
        type=job.type,
        cgpa=job.cgpa,
        deadline=job.deadline,
        skills=_skills_from_str(job.skills),
        logo=job.logo,
        color=job.color,
    )


def _application_out(app_obj: Application) -> ApplicationOut:
    return ApplicationOut(
        id=app_obj.id,
        status=app_obj.status,
        created_at=app_obj.created_at,
        job=_job_out(app_obj.job)
    )


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------
@app.get("/health")
def health():
    return {"status": "ok", "timestamp": datetime.utcnow().isoformat()}


@app.post("/auth/login", response_model=UserOut)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    if payload.role == "student":
        user = (
            db.query(User)
            .filter(User.role == "student", User.reg_no == payload.identifier)
            .first()
        )
    else:
        user = (
            db.query(User)
            .filter(User.role == "tpo", User.email == payload.identifier)
            .first()
        )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
        )

    # Simple password check: direct match first, then fallback to bcrypt for existing hashes
    is_valid = False
    if user.password_hash:
        if payload.password == user.password_hash:
            is_valid = True
        else:
            try:
                is_valid = pwd_context.verify(payload.password, user.password_hash)
            except Exception:
                is_valid = False

    if not is_valid:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
        )
    return _user_out(user)


@app.post("/users", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def create_user(payload: UserCreate, db: Session = Depends(get_db)):
    # Check if reg_no or email already exists
    if payload.reg_no and db.query(User).filter(User.reg_no == payload.reg_no).first():
        raise HTTPException(status_code=400, detail="Registration number already exists")
    if payload.email and db.query(User).filter(User.email == payload.email).first():
        raise HTTPException(status_code=400, detail="Email already exists")
    
    user = User(
        role=payload.role,
        reg_no=payload.reg_no,
        email=payload.email,
        password_hash=payload.password,
        name=payload.name,
        cgpa=payload.cgpa,
        branch=payload.branch,
        year=payload.year,
        phone=payload.phone,
        city=payload.city,
        skills=_skills_to_str(payload.skills),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return _user_out(user)


@app.get("/users", response_model=list[UserOut])
def list_users(db: Session = Depends(get_db)):
    users = db.query(User).filter(User.role == "student").all()
    return [_user_out(u) for u in users]


@app.put("/users/{user_id}", response_model=UserOut)
def update_user(user_id: int, payload: TPOUpdateUser, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Check uniqueness if changing reg_no or email
    if payload.reg_no and payload.reg_no != user.reg_no and db.query(User).filter(User.reg_no == payload.reg_no).first():
        raise HTTPException(status_code=400, detail="Registration number already exists")
    if payload.email and payload.email != user.email and db.query(User).filter(User.email == payload.email).first():
        raise HTTPException(status_code=400, detail="Email already exists")
    
    user.reg_no = payload.reg_no
    user.email = payload.email
    user.name = payload.name
    user.cgpa = payload.cgpa
    user.branch = payload.branch
    user.year = payload.year
    user.phone = payload.phone
    user.city = payload.city
    user.skills = _skills_to_str(payload.skills)
    if payload.password:
        user.password_hash = payload.password
    user.placed = payload.placed
    user.company = payload.company
    user.offer_type = payload.offer_type
    
    db.commit()
    db.refresh(user)
    return _user_out(user)


@app.put("/users/{user_id}/seeking", response_model=UserOut)
def update_student_seeking(user_id: int, payload: StudentUpdate, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user.seeking = payload.seeking
    db.commit()
    db.refresh(user)
    return _user_out(user)


@app.delete("/users/{user_id}")
def delete_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    db.delete(user)
    db.commit()
    return {"message": "User deleted"}


@app.get("/jobs", response_model=list[JobOut])
def list_jobs(db: Session = Depends(get_db)):
    jobs = db.query(Job).order_by(Job.deadline).all()
    return [_job_out(j) for j in jobs]


@app.post("/jobs", response_model=JobOut, status_code=status.HTTP_201_CREATED)
def create_job(payload: JobCreate, db: Session = Depends(get_db)):
    job = Job(
        company=payload.company,
        role=payload.role,
        package=payload.package,
        type=payload.type,
        cgpa=payload.cgpa,
        deadline=payload.deadline,
        skills=_skills_to_str(payload.skills),
        logo=(payload.logo or payload.company[:1]).upper(),
        color=payload.color or "#6366f1",
    )
    db.add(job)
    db.commit()
    db.refresh(job)
    return _job_out(job)


@app.put("/jobs/{job_id}", response_model=JobOut)
def update_job(job_id: int, payload: JobCreate, db: Session = Depends(get_db)):
    job = db.get(Job, job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    job.company = payload.company
    job.role = payload.role
    job.package = payload.package
    job.type = payload.type
    job.cgpa = payload.cgpa
    job.deadline = payload.deadline
    job.skills = _skills_to_str(payload.skills)
    job.logo = payload.logo or payload.company[:1].upper()
    job.color = payload.color or "#6366f1"
    
    db.commit()
    db.refresh(job)
    return _job_out(job)


@app.delete("/jobs/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_job(job_id: int, db: Session = Depends(get_db)):
    job = db.get(Job, job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    db.delete(job)
    db.commit()
    return None


@app.post("/applications", response_model=ApplicationOut, status_code=status.HTTP_201_CREATED)
def create_application(payload: ApplicationCreate, db: Session = Depends(get_db)):
    student = db.get(User, payload.student_id)
    job = db.get(Job, payload.job_id)
    if not student or student.role != "student":
        raise HTTPException(status_code=404, detail="Student not found")
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    existing = (
        db.query(Application)
        .filter(Application.student_id == payload.student_id, Application.job_id == payload.job_id)
        .first()
    )
    if existing:
        return _application_out(existing)

    app_obj = Application(student_id=payload.student_id, job_id=payload.job_id)
    db.add(app_obj)
    db.commit()
    db.refresh(app_obj)
    return _application_out(app_obj)


@app.get("/applications", response_model=list[ApplicationOut])
def list_applications(student_id: int = None, db: Session = Depends(get_db)):
    query = db.query(Application)
    if student_id:
        query = query.filter(Application.student_id == student_id)
    apps = query.all()
    return [_application_out(a) for a in apps]


@app.get("/applications/{student_id}", response_model=list[ApplicationOut])
def list_applications(student_id: int, db: Session = Depends(get_db)):
    apps = (
        db.query(Application)
        .filter(Application.student_id == student_id)
        .order_by(Application.created_at.desc())
        .all()
    )
    return [_application_out(a) for a in apps]


@app.get("/students", response_model=list[UserOut])
def list_students(db: Session = Depends(get_db)):
    students = db.query(User).filter(User.role == "student").order_by(User.reg_no).all()
    return [_user_out(s) for s in students]


@app.get("/timeline", response_model=list[TimelineOut])
def list_timeline(db: Session = Depends(get_db)):
    items = db.query(TimelineEvent).all()
    return [TimelineOut.model_validate(t, from_attributes=True) for t in items]


@app.get("/activity", response_model=list[ActivityOut])
def list_activity(db: Session = Depends(get_db)):
    items = db.query(ActivityLog).all()
    return [ActivityOut.model_validate(a, from_attributes=True) for a in items]


@app.get("/analytics", response_model=AnalyticsOut)
def analytics(db: Session = Depends(get_db)):
    total_students = db.query(func.count(User.id)).filter(User.role == "student").scalar() or 0
    placed = db.query(func.count(User.id)).filter(User.role == "student", User.placed.is_(True)).scalar() or 0
    total_apps = db.query(func.count(Application.id)).scalar() or 0
    summary = [
        {"label": "Total Registered", "value": total_students, "total": total_students},
        {"label": "Placed", "value": placed, "total": total_students},
        {"label": "Shortlisted", "value": max(1, total_apps // 2) if total_students else 0, "total": total_students or 1},
        {"label": "Not Applied", "value": max(0, total_students - total_apps), "total": total_students or 1},
    ]

    # Branch placement percentage
    branch_counts = (
        db.query(
            User.branch,
            func.count(User.id),
            func.sum(case((User.placed == True, 1), else_=0)),
        )
        .filter(User.role == "student")
        .group_by(User.branch)
        .all()
    )
    branchPlacement = []
    for branch, total, placed_count in branch_counts:
        pct = int((placed_count or 0) / total * 100) if total else 0
        branchPlacement.append({"branch": branch or "NA", "pct": pct})

    months = ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"]
    offers = [5, 12, 10, 22, 18, 28, 35, max(placed, 20)]
    packages = [
        {"range": "< ₹8L", "count": 18},
        {"range": "₹8–12L", "count": 32},
        {"range": "₹12–16L", "count": 38},
        {"range": "₹16–20L", "count": 22},
        {"range": "> ₹20L", "count": 10},
    ]
    topCompanies = [
        {"company": "Google", "offers": 8, "pkg": "₹28 LPA", "type": "Intern+FTE", "trend": "↑"},
        {"company": "Amazon", "offers": 12, "pkg": "₹22 LPA", "type": "FTE", "trend": "↑"},
        {"company": "Microsoft", "offers": 10, "pkg": "₹18 LPA", "type": "FTE", "trend": "→"},
        {"company": "Flipkart", "offers": 15, "pkg": "₹15 LPA", "type": "FTE", "trend": "↑"},
        {"company": "Razorpay", "offers": 7, "pkg": "₹14 LPA", "type": "FTE", "trend": "→"},
    ]

    return AnalyticsOut(
        months=months,
        offers=offers,
        branchPlacement=branchPlacement,
        summary=summary,
        packages=packages,
        topCompanies=topCompanies,
    )
