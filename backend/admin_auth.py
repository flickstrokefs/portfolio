import hashlib
import hmac
import os
import time
from fastapi import HTTPException, Request, status

SESSION_COOKIE = 'slab_admin_session'

def _secret() -> str:
    secret = os.getenv('ADMIN_SESSION_SECRET')
    if not secret:
        raise HTTPException(status_code=500, detail='Admin authentication is not configured')
    return secret

def _sign(value: str) -> str:
    return hmac.new(_secret().encode(), value.encode(), hashlib.sha256).hexdigest()

def create_session(user_id: str) -> str:
    issued = str(int(time.time()))
    payload = f'{user_id}:{issued}'
    return f'{payload}.{_sign(payload)}'

def require_admin(request: Request) -> str:
    token = request.cookies.get(SESSION_COOKIE, '')
    try:
        payload, signature = token.rsplit('.', 1)
        user_id, issued = payload.split(':', 1)
        valid = hmac.compare_digest(signature, _sign(payload))
        fresh = int(time.time()) - int(issued) < 60 * 60 * 24 * 7
    except (ValueError, TypeError):
        valid = fresh = False
        user_id = ''
    if not valid or not fresh or user_id != os.getenv('GITHUB_ALLOWED_USER_ID', ''):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Admin authentication required')
    return user_id
