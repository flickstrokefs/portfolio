import os
from urllib.parse import urlencode
import httpx
from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from admin_auth import SESSION_COOKIE, create_session, require_admin

router = APIRouter(prefix='/api/v1/admin', tags=['Admin'])

@router.get('/auth/github')
def github_login(response: Response):
    client_id = os.getenv('GITHUB_CLIENT_ID')
    if not client_id:
        raise HTTPException(status_code=500, detail='GitHub authentication is not configured')
    callback = os.getenv('GITHUB_CALLBACK_URL', 'http://127.0.0.1:8000/api/v1/admin/auth/github/callback')
    response.status_code = status.HTTP_307_TEMPORARY_REDIRECT
    response.headers['location'] = 'https://github.com/login/oauth/authorize?' + urlencode({
        'client_id': client_id,
        'redirect_uri': callback,
        'scope': 'read:user',
    })
    return response

@router.get('/auth/github/callback')
async def github_callback(code: str, response: Response):
    client_id = os.getenv('GITHUB_CLIENT_ID')
    client_secret = os.getenv('GITHUB_CLIENT_SECRET')
    allowed = os.getenv('GITHUB_ALLOWED_USER_ID')
    if not client_id or not client_secret or not allowed:
        raise HTTPException(status_code=500, detail='GitHub authentication is not configured')
    async with httpx.AsyncClient(timeout=10) as client:
        token_response = await client.post('https://github.com/login/oauth/access_token', data={
            'client_id': client_id, 'client_secret': client_secret, 'code': code
        }, headers={'Accept': 'application/json'})
        token_response.raise_for_status()
        token = token_response.json().get('access_token')
        user_response = await client.get('https://api.github.com/user', headers={
            'Authorization': f'Bearer {token}', 'Accept': 'application/vnd.github+json'
        })
        user_response.raise_for_status()
    user_id = str(user_response.json().get('id', ''))
    if user_id != allowed:
        raise HTTPException(status_code=403, detail='This GitHub account is not allowed')
    response.set_cookie(SESSION_COOKIE, create_session(user_id), httponly=True, secure=os.getenv('COOKIE_SECURE', 'false').lower() == 'true', samesite='lax', max_age=60 * 60 * 24 * 7)
    return {'ok': True}

@router.get('/session')
def admin_session(user_id: str = Depends(require_admin)):
    return {'authenticated': True, 'github_user_id': user_id}
