from datetime import date, datetime
from typing import List, Optional
from pydantic import BaseModel, Field


class UserOut(BaseModel):
    id: int
    role: str
    reg_no: Optional[str] = None
    email: Optional[str] = None
    password: Optional[str] = None
    name: str
    cgpa: Optional[float] = None
    branch: Optional[str] = None
    year: Optional[str] = None
    phone: Optional[str] = None
    city: Optional[str] = None
    skills: List[str] = []
    seeking: Optional[bool] = True
    placed: Optional[bool] = False
    company: Optional[str] = None
    offer_type: Optional[str] = None

    class Config:
        from_attributes = True


class UserCreate(BaseModel):
    role: str = Field(pattern="^(student|tpo)$")
    reg_no: Optional[str] = None
    email: Optional[str] = None
    password: str
    name: str
    cgpa: Optional[float] = None
    branch: Optional[str] = None
    year: Optional[str] = None
    phone: Optional[str] = None
    city: Optional[str] = None
    skills: List[str] = []


class LoginRequest(BaseModel):
    role: str = Field(pattern="^(student|tpo)$")
    identifier: str
    password: str


class StudentUpdate(BaseModel):
    seeking: bool


class TPOUpdateUser(BaseModel):
    reg_no: Optional[str] = None
    email: Optional[str] = None
    password: Optional[str] = None
    name: str
    cgpa: Optional[float] = None
    branch: Optional[str] = None
    year: Optional[str] = None
    phone: Optional[str] = None
    city: Optional[str] = None
    skills: List[str] = []
    placed: bool = False
    company: Optional[str] = None
    offer_type: Optional[str] = None


class JobOut(BaseModel):
    id: int
    company: str
    role: str
    package: str
    type: str
    cgpa: float
    deadline: Optional[date] = None
    skills: List[str] = []
    logo: str | None = None
    color: str | None = None

    class Config:
        from_attributes = True


class JobCreate(BaseModel):
    company: str
    role: str
    package: str
    type: str
    cgpa: float
    deadline: Optional[date] = None
    skills: List[str] = []
    logo: str | None = None
    color: str | None = None


class ApplicationOut(BaseModel):
    id: int
    status: str
    created_at: datetime
    job: JobOut

    class Config:
        from_attributes = True


class ApplicationCreate(BaseModel):
    student_id: int
    job_id: int


class TimelineOut(BaseModel):
    id: int
    date: str
    company: str
    action: str
    type: str

    class Config:
        from_attributes = True


class ActivityOut(BaseModel):
    id: int
    time: str
    msg: str
    dot: str | None = None

    class Config:
        from_attributes = True


class AnalyticsOut(BaseModel):
    months: List[str]
    offers: List[int]
    branchPlacement: List[dict]
    summary: List[dict]
    packages: List[dict]
    topCompanies: List[dict]
