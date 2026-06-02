from datetime import datetime
from sqlalchemy.orm import Session
from passlib.context import CryptContext

from models import User, Job, TimelineEvent, ActivityLog

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_pwd(raw: str) -> str:
    return pwd_context.hash(raw)


def seed(db: Session) -> None:
    """Seed demo data only when tables are empty."""
    if db.query(User).first():
        return

    # --- Users (students + TPO admin) ---
    students = [
        {
            "reg_no": "11022210035",
            "password": "student123",
            "name": "Sanskaar Singh",
            "cgpa": 8.2,
            "branch": "CSE",
            "year": "4th",
            "email": "sanskaar@srm.edu",
            "phone": "+91 98765 43210",
            "city": "Delhi",
            "skills": ["Python", "React", "FastAPI", "MongoDB", "DSA", "Git", "Docker"],
            "seeking": True,
            "placed": False,
            "company": None,
            "offer_type": None,
        },
        {
            "reg_no": "11022210037",
            "password": "student456",
            "name": "Zubair Iqubal",
            "cgpa": 7.8,
            "branch": "CSE",
            "year": "4th",
            "email": "zubair@srm.edu",
            "phone": "+91 98765 43211",
            "city": "Noida",
            "skills": ["Java", "Spring Boot", "MySQL", "DSA", "OOP"],
            "seeking": True,
            "placed": False,
            "company": None,
            "offer_type": None,
        },
        # Additional students used in TPO view
        {
            "reg_no": "11022210011",
            "password": "student111",
            "name": "Aarav Mehta",
            "cgpa": 8.9,
            "branch": "CSE",
            "year": "4th",
            "email": "aarav@srm.edu",
            "city": "Chennai",
            "skills": ["Python", "SQL"],
            "seeking": False,  # Already placed
            "placed": True,
            "company": "Google",
            "offer_type": "Internship",
        },
        {
            "reg_no": "11022210022",
            "password": "student222",
            "name": "Priya Sharma",
            "cgpa": 8.1,
            "branch": "CSE",
            "year": "4th",
            "email": "priya@srm.edu",
            "city": "Delhi",
            "skills": ["Java", "Spring Boot", "SQL"],
            "seeking": False,  # Already placed
            "placed": True,
            "company": "Microsoft",
            "offer_type": "FTE",
        },
        {
            "reg_no": "11022210033",
            "password": "student333",
            "name": "Rahul Verma",
            "cgpa": 7.6,
            "branch": "CSE",
            "year": "4th",
            "email": "rahul@srm.edu",
            "city": "Jaipur",
            "skills": ["C++", "DSA"],
            "seeking": True,
            "placed": False,
            "company": None,
            "offer_type": None,
        },
        {
            "reg_no": "11022210044",
            "password": "student444",
            "name": "Sneha Patel",
            "cgpa": 9.1,
            "branch": "IT",
            "year": "4th",
            "email": "sneha@srm.edu",
            "city": "Pune",
            "skills": ["React", "Node.js"],
            "seeking": False,  # Already placed
            "placed": True,
            "company": "Amazon",
            "offer_type": "FTE",
        },
        {
            "reg_no": "11022210055",
            "password": "student555",
            "name": "Karan Singh",
            "cgpa": 6.8,
            "branch": "CSE",
            "year": "4th",
            "email": "karan@srm.edu",
            "city": "Delhi",
            "skills": ["HTML", "CSS"],
            "seeking": True,
            "placed": False,
            "company": None,
            "offer_type": None,
        },
        {
            "reg_no": "11022210066",
            "password": "student666",
            "name": "Ananya Gupta",
            "cgpa": 8.4,
            "branch": "ECE",
            "year": "4th",
            "email": "ananya@srm.edu",
            "city": "Mumbai",
            "skills": ["Python", "Analytics"],
            "placed": True,
            "company": "Flipkart",
            "offer_type": "FTE",
        },
        {
            "reg_no": "11022210077",
            "password": "student777",
            "name": "Vikram Rao",
            "cgpa": 7.2,
            "branch": "CSE",
            "year": "4th",
            "email": "vikram@srm.edu",
            "city": "Hyderabad",
            "skills": ["Go", "MySQL"],
            "seeking": True,
            "placed": False,
            "company": None,
            "offer_type": None,
        },
        {
            "reg_no": "11022210088",
            "password": "student888",
            "name": "Ishita Jain",
            "cgpa": 8.7,
            "branch": "IT",
            "year": "4th",
            "email": "ishita@srm.edu",
            "city": "Surat",
            "skills": ["React", "MongoDB"],
            "seeking": False,  # Already placed
            "placed": True,
            "company": "Razorpay",
            "offer_type": "FTE",
        },
    ]

    tpo_user = {
        "email": "tpo@srm.edu",
        "password": "tpo123",
        "name": "Mr. Shakeel",
        "role": "tpo",
        "branch": None,
        "cgpa": None,
    }

    for s in students:
        user = User(
            role="student",
            reg_no=s["reg_no"],
            email=s.get("email"),
            password_hash=s["password"],
            name=s["name"],
            cgpa=s.get("cgpa"),
            branch=s.get("branch"),
            year=s.get("year"),
            phone=s.get("phone"),
            city=s.get("city"),
            skills=",".join(s.get("skills", [])),
            seeking=s.get("seeking", True),
            placed=s.get("placed", False),
            company=s.get("company"),
            offer_type=s.get("offer_type"),
        )
        db.add(user)

    db.add(
        User(
            role="tpo",
            email=tpo_user["email"],
            password_hash=tpo_user["password"],
            name=tpo_user["name"],
        )
    )
    db.flush()

    # --- Jobs (company drives) ---
    jobs = [
        {
            "company": "Google",
            "role": "SDE Intern",
            "package": "₹80,000/mo",
            "type": "Internship",
            "cgpa": 8.5,
            "deadline": "2024-03-15",
            "skills": ["DSA", "Python", "System Design"],
            "logo": "G",
            "color": "#4285F4",
        },
        {
            "company": "Microsoft",
            "role": "Software Engineer",
            "package": "₹18 LPA",
            "type": "FTE",
            "cgpa": 7.5,
            "deadline": "2024-03-20",
            "skills": ["C++", "Azure", "OOP"],
            "logo": "M",
            "color": "#00A4EF",
        },
        {
            "company": "Amazon",
            "role": "SDE-1",
            "package": "₹20 LPA",
            "type": "FTE",
            "cgpa": 8.0,
            "deadline": "2024-03-22",
            "skills": ["Java", "AWS", "OOPS", "LLD"],
            "logo": "A",
            "color": "#FF9900",
        },
        {
            "company": "Flipkart",
            "role": "Backend Engineer",
            "package": "₹16 LPA",
            "type": "FTE",
            "cgpa": 7.0,
            "deadline": "2024-03-28",
            "skills": ["Go", "MySQL", "Redis"],
            "logo": "F",
            "color": "#F74F00",
        },
        {
            "company": "Zomato",
            "role": "Product Intern",
            "package": "₹60,000/mo",
            "type": "Internship",
            "cgpa": 7.0,
            "deadline": "2024-04-02",
            "skills": ["SQL", "Analytics", "Figma"],
            "logo": "Z",
            "color": "#E23744",
        },
        {
            "company": "Razorpay",
            "role": "Full Stack Dev",
            "package": "₹14 LPA",
            "type": "FTE",
            "cgpa": 7.5,
            "deadline": "2024-04-05",
            "skills": ["React", "Node.js", "MongoDB"],
            "logo": "R",
            "color": "#2E74F0",
        },
    ]

    job_objs = []
    for j in jobs:
        job = Job(
            company=j["company"],
            role=j["role"],
            package=j["package"],
            type=j["type"],
            cgpa=j["cgpa"],
            deadline=datetime.fromisoformat(j["deadline"]).date(),
            skills=",".join(j["skills"]),
            logo=j["logo"],
            color=j["color"],
        )
        db.add(job)
        job_objs.append(job)

    # --- Timeline ---
    timeline = [
        {"date": "Mar 10", "company": "Google", "action": "Drive Announced", "type": "info"},
        {"date": "Mar 15", "company": "Microsoft", "action": "Applications Open", "type": "success"},
        {"date": "Mar 18", "company": "Amazon", "action": "Test Scheduled", "type": "warning"},
        {"date": "Mar 22", "company": "Flipkart", "action": "Interviews Begin", "type": "success"},
    ]
    for t in timeline:
        db.add(TimelineEvent(**t))

    # --- Activity ---
    activity = [
        {"time": "2h ago", "msg": "Google shortlisted 12 students for interview", "dot": "green"},
        {"time": "5h ago", "msg": "Microsoft deadline extended by 3 days", "dot": "blue"},
        {"time": "1d ago", "msg": "Amazon offer letters sent to 8 students", "dot": "green"},
        {"time": "2d ago", "msg": "Swiggy joined the placement drive", "dot": "blue"},
        {"time": "3d ago", "msg": "Flipkart technical round completed", "dot": "green"},
    ]
    for a in activity:
        db.add(ActivityLog(**a))

    db.commit()
