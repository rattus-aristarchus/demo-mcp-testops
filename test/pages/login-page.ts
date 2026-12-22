import type { Page } from "@playwright/test";
import type { Locator } from "@playwright/test";

/**
 * Page Object формы входа (app/public/login.html).
 * Локаторы — только по data-testid (см. e2e-rules.md).
 * Все expect() — на уровне спеков.
 */
export class LoginPage {
  readonly form: Locator;
  readonly loginInput: Locator;
  readonly passwordInput: Locator;
  readonly loginError: Locator;
  readonly passwordError: Locator;
  readonly formError: Locator;
  readonly submitButton: Locator;

  constructor(private readonly page: Page) {
    this.form = page.getByTestId("login-form");
    this.loginInput = page.getByTestId("login-input");
    this.passwordInput = page.getByTestId("password-input");
    this.loginError = page.getByTestId("login-error");
    this.passwordError = page.getByTestId("password-error");
    this.formError = page.getByTestId("form-error");
    this.submitButton = page.getByTestId("login-submit");
  }

  async goto(): Promise<void> {
    await this.page.goto("/login");
  }

  async fillLogin(value: string): Promise<void> {
    await this.loginInput.fill(value);
  }

  async fillPassword(value: string): Promise<void> {
    await this.passwordInput.fill(value);
  }

  async clearFields(): Promise<void> {
    await this.loginInput.clear();
    await this.passwordInput.clear();
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
  }
}
