# Collaboration server

The static portal is fully readable without an account. Its private local notebook works in browser storage. To enable persistent researcher accounts, shared notes and moderated evidence submissions, run the Python 3.11+ server from the repository root:

```sh
python backend/server.py
```

Open http://127.0.0.1:8000 and choose Research workspace. To create a reviewer without hard-coded credentials:

```sh
python backend/server.py --create-admin reviewer
```

The password is requested interactively. Reviewer accounts cannot approve their own submissions. Approval means a reviewer approved a contribution; it does not automatically modify the archaeological database or establish peer-reviewed truth.

## Private data and public hosting

The server uses SQLite, scrypt password hashing, hashed session tokens, expiring HttpOnly SameSite cookies, source-record validation, same-origin mutation checks, account rate limits and owner checks. Shared notes and approved submissions are visible to signed-in researchers, not anonymous visitors. There is no email or password-reset service; manage this initial implementation with a small trusted community. Retain the database outside the static web root and never commit it.

For an internet deployment use a maintained reverse proxy with TLS, request limits, backups, monitoring, and a suitable production security review. Bind to localhost behind the proxy; set the exact public origin, for example:

```sh
SS_ORIGIN=https://your-domain.example SS_DB=/secure/path/research.sqlite3 python backend/server.py --host 127.0.0.1 --port 8000
```

The built-in HTTP server is a working reference implementation, not an internet-hardened application server. Do not expose it directly to the internet. Configure registration policy with --closed-registration as needed. GitHub Pages only serves static files and cannot run this backend.

## Tests

```sh
python -m unittest discover -s backend -p 'test_*.py' -v
```

The two HTTP integration cases verify registration/login, private-note isolation, sharing, ownership, review permissions, logout, source-record validation, cross-origin protection, and rejection of direct database downloads. They were run locally; the Git blob hashes of the committed server and tests match the tested files.
