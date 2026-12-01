# ShopAI: Authentication Design (JWT, HS256)

Used in Phase 2. Also referenced by Phases 3 to 7.

This replaces the `demo-token-{userId}` token from the original LLD with signed JWTs.

## Registration

- Fields: name, email, password.
- Validate name, email format and password length (minimum 8). Reject a duplicate email with 400.
- Store the email in lowercase and the password as a bcrypt hash. Return 201 with the user details (never the hash).

## Login

- Validate the email and password. Wrong credentials return 401 with the generic message: Invalid email or password.
- Return `{access_token, token_type, user}`. `token_type` is `bearer`.

## Token

- Library: PyJWT.
- Algorithm: HS256, signed with `JWT_SECRET_KEY`.
- Payload: `sub` (the user id as a string), `email`, `iat` (issued at) and `exp` (expiry, `JWT_EXPIRE_MINUTES` after issue, default 60).
- Do not put the password, hash or other sensitive data in the token.

## Protecting endpoints

- Protected requests send `Authorization: Bearer {jwt}`.
- `get_current_user` in `dependencies.py` decodes the token with PyJWT, enforcing the HS256 algorithm and the expiry, then loads the user from SQL Server by `sub`.
- Return 401 if the header is missing, the token is malformed, invalid or expired, or the user no longer exists.
- Protected endpoints: GET /api/auth/me, POST /api/order, GET /api/order, PATCH /api/order/{id}/cancel, POST /api/chat.
- `GET /api/auth/me` returns the current user. It is the first protected route, so Phase 2 can test valid, missing, tampered and expired tokens, and the frontend can use it to restore a session.

## Frontend behaviour

- The frontend stores the token in localStorage.
- An HTTP interceptor attaches the token to API requests.
- On a 401 response the session is cleared and the user is sent to the login page.
- A route guard protects pages that require login.

## Security notes

- HS256 uses one shared secret to sign and verify. That is appropriate because only this backend issues and verifies tokens.
- `JWT_SECRET_KEY` must be a long random value (at least 32 characters) stored only in the backend environment, never in code, git or the frontend.
- Keep all token creation and validation inside `auth_service.py` so the algorithm can be changed later (for example to RS256) by editing one file and the configuration.
