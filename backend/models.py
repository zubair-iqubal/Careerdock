from datetime import datetime, date
from sqlalchemy import Column, Integer, String, Float, Boolean, Date, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    role = Column(String, index=True)  # "student" or "tpo"
    reg_no = Column(String, unique=True, nullable=True, index=True)
    email = Column(String, unique=True, nullable=True, index=True)
    password_hash = Column(String, nullable=False)
    name = Column(String, nullable=False)
    cgpa = Column(Float, nullable=True)
    branch = Column(String, nullable=True)
    year = Column(String, nullable=True)
    phone = Column(String, nullable=True)
    city = Column(String, nullable=True)
    skills = Column(Text, nullable=True)  # comma separated
    seeking = Column(Boolean, default=True)  # whether student is actively seeking jobs
    placed = Column(Boolean, default=False)
    company = Column(String, nullable=True)
    offer_type = Column(String, nullable=True)

    applications = relationship("Application", back_populates="student")


class Job(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, index=True)
    company = Column(String, nullable=False)
    role = Column(String, nullable=False)
    package = Column(String, nullable=False)
    type = Column(String, nullable=False)  # FTE / Internship
    cgpa = Column(Float, nullable=False, default=0.0)
    deadline = Column(Date, nullable=True)
    skills = Column(Text, nullable=True)  # comma separated
    logo = Column(String, nullable=True)
    color = Column(String, nullable=True)

    applications = relationship("Application", back_populates="job")


class Application(Base):
    __tablename__ = "applications"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    job_id = Column(Integer, ForeignKey("jobs.id"), nullable=False)
    status = Column(String, default="Under Review")
    created_at = Column(DateTime, default=datetime.utcnow)

    student = relationship("User", back_populates="applications")
    job = relationship("Job", back_populates="applications")


class TimelineEvent(Base):
    __tablename__ = "timeline"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(String, nullable=False)
    company = Column(String, nullable=False)
    action = Column(String, nullable=False)
    type = Column(String, nullable=False)  # info/success/warning


class ActivityLog(Base):
    __tablename__ = "activity"

    id = Column(Integer, primary_key=True, index=True)
    time = Column(String, nullable=False)
    msg = Column(String, nullable=False)
    dot = Column(String, nullable=True)
