// Client-side behaviour of the login form.
// Mirrors the expectations of the manual test cases in TestOps project 2844.

const form = document.querySelector('[data-testid="login-form"]');
const loginInput = document.querySelector('[data-testid="login-input"]');
const passwordInput = document.querySelector('[data-testid="password-input"]');
const loginError = document.querySelector('[data-testid="login-error"]');
const passwordError = document.querySelector('[data-testid="password-error"]');
const formError = document.querySelector('[data-testid="form-error"]');
const submitButton = document.querySelector('[data-testid="login-submit"]');
const submitSpinner = document.querySelector('[data-testid="login-submit-spinner"]');
const submitLabel = submitButton.querySelector(".login-form__submit-label");

const returnUrl = new URLSearchParams(window.location.search).get("returnUrl") || "";

// «Нет ответа 10 секунд» — a request that takes longer is aborted and
// treated the same as a network or server failure.
const REQUEST_TIMEOUT_MS = 10_000;

let isSubmitting = false;

function setSubmitting(on) {
  isSubmitting = on;
  loginInput.disabled = on;
  passwordInput.disabled = on;
  submitButton.disabled = on;
  submitButton.classList.toggle("is-loading", on);
  submitButton.setAttribute("aria-busy", String(on));
  submitSpinner.hidden = !on;
  submitLabel.textContent = on ? "Вход…" : "Войти";
}

function showFieldError(el, input, message) {
  el.textContent = message;
  el.hidden = false;
  input.setAttribute("aria-invalid", "true");
}

function clearErrors() {
  for (const [el, input] of [
    [loginError, loginInput],
    [passwordError, passwordInput],
  ]) {
    el.textContent = "";
    el.hidden = true;
    input.removeAttribute("aria-invalid");
  }
  formError.textContent = "";
  formError.hidden = true;
}

// Network failure, server 5xx or a 10-second timeout: one generic message,
// both field values are preserved.
function showTransientError() {
  formError.textContent = "Не удалось войти. Попробуйте ещё раз";
  formError.hidden = false;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  // A repeated click or Enter while a request is in flight sends nothing.
  if (isSubmitting) return;
  clearErrors();

  // Leading/trailing spaces of the login are trimmed before sending;
  // the password goes to the server exactly as typed (spaces preserved).
  const login = loginInput.value.trim();
  const password = passwordInput.value;

  // Empty fields are validated on the client only when the form is submitted:
  // no request is sent, and focus moves to the first empty field.
  let firstInvalid = null;
  if (!login) {
    showFieldError(loginError, loginInput, "Введите логин");
    firstInvalid = firstInvalid ?? loginInput;
  }
  if (!password) {
    showFieldError(passwordError, passwordInput, "Введите пароль");
    firstInvalid = firstInvalid ?? passwordInput;
  }
  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  setSubmitting(true);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response;
  try {
    response = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ login, password, returnUrl }),
      signal: controller.signal,
    });
  } catch {
    showTransientError();
    return;
  } finally {
    clearTimeout(timeout);
    setSubmitting(false);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (response.ok && data?.ok) {
    // Success: the originally requested protected page, otherwise the main page.
    window.location.assign(data.redirectUrl);
    return;
  }

  // 401 (wrong pair / unknown login) and 423 (locked): message above the
  // submit button; the login is preserved, the password is cleared,
  // focus moves to the password field.
  if (data && typeof data.message === "string" && (response.status === 401 || response.status === 423)) {
    formError.textContent = data.message;
    formError.hidden = false;
    passwordInput.value = "";
    passwordInput.focus();
    return;
  }

  // Any other failure (5xx, malformed body): generic message, values kept.
  showTransientError();
});
