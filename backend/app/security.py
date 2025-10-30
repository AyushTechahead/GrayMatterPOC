
import os
from fastapi import Header, HTTPException
from dotenv import load_dotenv

load_dotenv()
ADMIN_TOKEN = os.getenv("ADMIN_TOKEN", "changeme-admin-token")

def verify_admin(authorization: str = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(401, "Missing admin token")
    token = authorization.split(" ",1)[1]
    if token != ADMIN_TOKEN:
        raise HTTPException(403, "Invalid admin token")
    return token
