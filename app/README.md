# login-demo-app

A small login application implementing the behaviour described in the 21 manual
test cases of TestOps project 2844. Zero dependencies — plain Node.js,
designed to be tested with TypeScript + Playwright.

## Run

```bash
npm run dev                 # http://127.0.0.1:7100
npm run dev -- --port 8080  # custom port (PORT env var works too)
```

## Accounts

The test cases refer to abstract logins A, B and C:

| Test-case login | App login | Password      |
| --------------- | --------- | ------------- |
| A               | `alice`   | `password123` |
| B               | `bob`     | `password789` |
| C               | `carol`   | `password456` |

Any other login is unregistered: the server answers exactly as for a wrong
password, so registered logins are not disclosed.

## Pages

- `/login` — login form. Focus starts in «Логин»; Tab order is
  «Логин» → «Пароль» → «Войти». Redirects authenticated users to `/home`.
- `/home` — main page (protected).
- `/dashboard` — protected page; anonymous visits redirect to
  `/login?returnUrl=/dashboard`, and a successful login returns the user here
  instead of `/home`.

## Form behaviour (client)

- «Логин» is limited to 64 characters, «Пароль» to 128; the password is masked
  and sent exactly as typed (spaces preserved), the login is trimmed.
- Fields are validated only when the form is submitted. Empty «Логин» →
  «Введите логин», empty «Пароль» → «Введите пароль» under the field; no
  request is sent, focus moves to the first empty field. The «Войти» button
  stays enabled even with empty fields.
- Submit works by the button or by Enter in either field.
- While a request is in flight the button and both fields are disabled, the
  button shows a loading indicator («Вход…»), and repeated clicks or Enter
  send no second request. The request aborts after 10 seconds without a reply.
- Wrong pair / unknown login / locked → server message above the «Войти»
  button; the login is preserved, the password is cleared, focus moves to
  «Пароль».
- Network failure, server 5xx or timeout → «Не удалось войти. Попробуйте ещё
  раз» above the button; both field values are preserved.

## API

- `POST /api/login` — body `{ "login", "password", "returnUrl" }`.
  - `200 { ok: true, redirectUrl }` — success; sets the `sid` session cookie.
  - `401 { ok: false, code: "invalid_credentials", message: "Неверный логин или пароль" }` —
    failures 1–4. Identical for a wrong password and an unknown login.
  - `423 { ok: false, code: "locked", message: "Слишком много попыток. Попробуйте через 15 минут" }` —
    5th consecutive failure and every attempt while the 15-minute lock is active,
    including attempts with valid credentials.
- `POST /api/logout` — destroys the session and clears the cookie.

Failure counters and locks are tracked per login, including unregistered ones.
A successful login resets the counter. A lock of one login does not affect
others — while `alice` is locked, `bob` logs in normally.

## Test hooks (for Playwright fixtures)

- `POST /__test__/reset` — clears all counters, locks and sessions.
  Call in test setup for isolation.
- `POST /__test__/expire-locks` — expires every active lock immediately,
  simulating "15 minutes have passed" without real waiting.

## Selectors (stable `data-testid`)

| Element                    | `data-testid`           |
| -------------------------- | ----------------------- |
| Login page root            | `login-page`            |
| Form                       | `login-form`            |
| «Логин» input              | `login-input`           |
| «Пароль» input             | `password-input`        |
| Error under «Логин»        | `login-error`           |
| Error under «Пароль»       | `password-error`        |
| Form error above «Войти»   | `form-error`            |
| «Войти» button             | `login-submit`          |
| Loading spinner in button  | `login-submit-spinner`  |
| Main page root             | `home-page`             |
| Protected page root        | `dashboard-page`        |
| «Выйти» button             | `logout-button`         |
