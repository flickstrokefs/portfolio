import os
import json
import base64
from pathlib import Path
from urllib.parse import urlencode
import httpx
from fastapi import APIRouter, Body, Depends, HTTPException, Request, Response, status
from fastapi.responses import RedirectResponse
from admin_auth import SESSION_COOKIE, create_session, require_admin
from database import list_contact_submissions, mark_contact_read, delete_contact_submission

router = APIRouter(prefix='/api/v1/admin', tags=['Admin'])
CONTENT_FILE = Path(__file__).parent.parent / 'data' / 'content.json'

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
async def github_callback(code: str):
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
        raise HTTPException(status_code=403, detail=f'This GitHub account is not allowed. Its numeric user ID is {user_id}.')
    secure_cookie = os.getenv('COOKIE_SECURE', 'false').lower() == 'true'
    redirect = RedirectResponse(os.getenv('FRONTEND_ADMIN_URL', 'http://localhost:3000/admin'), status_code=303)
    redirect.set_cookie(SESSION_COOKIE, create_session(user_id), httponly=True, secure=secure_cookie, samesite='none' if secure_cookie else 'lax', max_age=60 * 60 * 24 * 7)
    return redirect

@router.get('/session')
def admin_session(user_id: str = Depends(require_admin)):
    return {'authenticated': True, 'github_user_id': user_id}

@router.get('/github/repos')
async def github_repositories(_: str = Depends(require_admin)):
    token = os.getenv('GITHUB_REPO_TOKEN')
    if not token:
        raise HTTPException(status_code=503, detail='GITHUB_REPO_TOKEN is not configured')
    async with httpx.AsyncClient(timeout=15) as client:
        response = await client.get('https://api.github.com/user/repos', headers={
            'Authorization': f'Bearer {token}',
            'Accept': 'application/vnd.github+json',
        }, params={'visibility': 'all', 'affiliation': 'owner,collaborator,organization_member', 'per_page': 100, 'sort': 'updated'})
        response.raise_for_status()
    return [{
        'id': str(repo['id']), 'name': repo['name'], 'full_name': repo['full_name'],
        'description': repo.get('description'), 'html_url': repo['html_url'],
        'private': repo.get('private', False), 'default_branch': repo.get('default_branch', 'main'),
    } for repo in response.json()]

@router.get('/content')
def get_content(_: str = Depends(require_admin)):
    return json.loads(CONTENT_FILE.read_text(encoding='utf-8'))

@router.put('/content')
def save_draft(payload: dict, _: str = Depends(require_admin)):
    required = {'profile', 'academic', 'projects', 'skills', 'achievements', 'credentials', 'roadmap'}
    missing = required.difference(payload)
    if missing or not isinstance(payload.get('projects'), list) or not isinstance(payload.get('skills'), list):
        raise HTTPException(status_code=422, detail=f'Invalid content shape; missing {sorted(missing)}')
    draft = CONTENT_FILE.with_suffix('.draft.json')
    draft.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    return {'ok': True, 'draft': True}

@router.post('/publish')
async def publish_content(payload: dict | None = Body(default=None), _: str = Depends(require_admin)):
    token = os.getenv('GITHUB_REPO_TOKEN')
    repository = os.getenv('GITHUB_REPOSITORY')
    branch = os.getenv('GITHUB_CONTENT_BRANCH', 'master')
    draft = CONTENT_FILE.with_suffix('.draft.json')
    if not token or not repository or repository in {'owner/repository', 'GITHUB_REPOSITORY=owner/repository'}:
        raise HTTPException(status_code=409, detail='Publishing needs GITHUB_REPO_TOKEN and GITHUB_REPOSITORY=flickstrokefs/portfolio')
    if payload is not None:
        required = {'profile', 'academic', 'projects', 'skills', 'achievements', 'credentials', 'roadmap'}
        missing = required.difference(payload)
        if missing or not isinstance(payload.get('projects'), list) or not isinstance(payload.get('skills'), list):
            raise HTTPException(status_code=422, detail=f'Invalid publish content; missing {sorted(missing)}')
        draft.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    if not draft.exists():
        raise HTTPException(status_code=409, detail='No draft content was provided. Save the draft or keep the editor open and try Publish again.')
    async with httpx.AsyncClient(timeout=20) as client:
        headers = {'Authorization': f'Bearer {token}', 'Accept': 'application/vnd.github+json'}
        url = f'https://api.github.com/repos/{repository}/contents/backend/data/content.json'
        try:
            current = await client.get(url, headers=headers, params={'ref': branch})
            current.raise_for_status()
            result = await client.put(url, headers=headers, json={
                'message': 'chore(content): publish portfolio draft',
                'content': base64.b64encode(draft.read_bytes()).decode(),
                'sha': current.json()['sha'], 'branch': branch,
            })
            result.raise_for_status()
        except httpx.HTTPStatusError as error:
            detail = error.response.json().get('message', 'GitHub API rejected the publish request')
            raise HTTPException(status_code=502, detail=f'GitHub publish failed ({error.response.status_code}): {detail}') from error
        except httpx.HTTPError as error:
            raise HTTPException(status_code=502, detail='Could not reach GitHub to publish the draft') from error
    CONTENT_FILE.write_bytes(draft.read_bytes())
    draft.unlink()
    return {'ok': True, 'commit': result.json().get('commit', {}).get('sha')}

@router.get('/messages')
def messages(_: str = Depends(require_admin)):
    return list_contact_submissions()

@router.patch('/messages/{message_id}/read')
def read_message(message_id: int, _: str = Depends(require_admin)):
    if not mark_contact_read(message_id): raise HTTPException(status_code=404, detail='Message not found')
    return {'ok': True}

@router.delete('/messages/{message_id}')
def remove_message(message_id: int, _: str = Depends(require_admin)):
    if not delete_contact_submission(message_id): raise HTTPException(status_code=404, detail='Message not found')
    return {'ok': True}
