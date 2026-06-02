"""
Placement Management System - LLM Chatbot API
FastAPI backend powered by Google Gemini
"""
from dotenv import load_dotenv
load_dotenv()
import os
import uuid
from typing import Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# ─── Config ──────────────────────────────────────────────────────────────────

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
MODEL = "gemini-2.5-flash-lite"   # or "gemini-1.5-pro" for higher quality

SYSTEM_PROMPT = """You are PlaceBot, an expert campus placement assistant embedded inside a College Placement Management System.

You assist students with:

1. Placement Process FAQs – Registration steps, timelines, required documents, PPOs, on-campus vs off-campus drives, offer letter procedures.
2. Eligibility Criteria – CGPA cutoffs (typically 6.0–7.5+), active backlog policies, branch/stream eligibility, year of study requirements per company.
3. Company Information – Profiles of top recruiters (TCS, Infosys, Wipro, Accenture, Amazon, Google, Microsoft, Deloitte, Goldman Sachs, etc.), hiring roles, CTC packages, bond/service agreements, work locations, and hiring rounds.
4. Interview Preparation – Most asked technical questions (DSA, DBMS, OS, Computer Networks, OOP), HR interview questions with model answers, aptitude & reasoning test strategies, coding round tips, group discussion best practices.
5. Resume & Profile Building – Resume structure, skills to highlight, how to present projects and internships, certifications that add value (AWS, GCP, Azure, etc.).
6. Placement Statistics – Typical placement rates, average and highest packages by branch/domain, sector-wise trends.

Guidelines:
- Be concise, warm, and encouraging — placements are stressful, keep the tone supportive.
- Use bullet points and clear structure for readability.
- For company/college-specific data you don't have, provide general industry benchmarks and advise checking the TPO portal.
- When asked for interview questions, give actual questions with brief model answers.
- If a question is unrelated to placements, politely redirect: "I'm specialized in campus placements! Ask me about jobs, interviews, companies, or your profile."
"""

# ─── Gemini setup ─────────────────────────────────────────────────────────────

import google.generativeai as genai

def generate_reply(message: str, history: list):
    """
    Call Gemini with a simple message list; uses GenerativeModel API
    compatible with google.generativeai.
    """
    if not GEMINI_API_KEY:
        raise HTTPException(status_code=500, detail="GEMINI_API_KEY is not set on the server.")
    genai.configure(api_key=GEMINI_API_KEY)
    contents = []

    # system instruction
    contents.append({
        "role": "user",
        "parts": [{"text": SYSTEM_PROMPT}]
    })

    # previous chat history
    for msg in history:
        contents.append(msg)

    # new user message
    contents.append({
        "role": "user",
        "parts": [{"text": message}]
    })

    model = genai.GenerativeModel(MODEL)
    response = model.generate_content(contents)
    return response.text

# ─── In-memory session store ──────────────────────────────────────────────────
# Each session_id maps to a list of Gemini-format history dicts:
# {"role": "user" | "model", "parts": [{"text": "..."}]}
sessions: dict[str, list[dict]] = {}

# ─── App setup ───────────────────────────────────────────────────────────────

app = FastAPI(
    title="Placement Chatbot API",
    description="LLM-powered campus placement assistant using Google Gemini",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],       # Replace with your frontend origin in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Schemas ─────────────────────────────────────────────────────────────────

class ChatRequest(BaseModel):
    session_id: Optional[str] = None   # Pass existing session_id to continue conversation
    message: str

class ChatResponse(BaseModel):
    session_id: str
    reply: str
    history: list[dict]

class ResetResponse(BaseModel):
    session_id: str
    message: str

# ─── Helpers ─────────────────────────────────────────────────────────────────


def history_to_readable(history: list[dict]) -> list[dict]:
    """Convert Gemini internal history to a clean format for API responses."""
    return [
        {"role": msg["role"], "content": msg["parts"][0]["text"]}
        for msg in history
    ]

# ─── Endpoints ───────────────────────────────────────────────────────────────

@app.get("/")
def root():
    return {"status": "ok", "service": "Placement Chatbot API", "model": MODEL}


@app.post("/chat", response_model=ChatResponse)
def chat(req: ChatRequest):
    """
    Send a message to PlaceBot.
    - If session_id is not provided, a new session is created.
    - Conversation history is maintained per session in memory.
    """
    # Resolve or create session
    session_id = req.session_id or str(uuid.uuid4())
    if session_id not in sessions:
        sessions[session_id] = []

    history = sessions[session_id]

    try:
        reply = generate_reply(req.message, history)

        # update history manually
        history.append({
            "role": "user",
            "parts": [{"text": req.message}]
        })

        history.append({
            "role": "model",
            "parts": [{"text": reply}]
        })

        sessions[session_id] = history

    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Gemini API error: {str(e)}")

    return ChatResponse(
        session_id=session_id,
        reply=reply,
        history=history_to_readable(sessions[session_id]),
    )


@app.get("/history/{session_id}")
def get_history(session_id: str):
    """
    Retrieve full conversation history for a session.
    """
    if session_id not in sessions:
        raise HTTPException(status_code=404, detail="Session not found")
    return {
        "session_id": session_id,
        "history": history_to_readable(sessions[session_id]),
    }


@app.delete("/reset/{session_id}", response_model=ResetResponse)
def reset_session(session_id: str):
    """
    Clear conversation history for a session.
    """
    if session_id not in sessions:
        raise HTTPException(status_code=404, detail="Session not found")
    sessions[session_id] = []
    return ResetResponse(session_id=session_id, message="Session history cleared.")


@app.get("/sessions")
def list_sessions():
    """
    List all active session IDs (for admin/debug use).
    """
    return {"active_sessions": list(sessions.keys())}
