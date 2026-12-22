import { allureId, feature, step, story } from "allure-js-commons";
import { expect, test } from "../fixtures.js";
import { LoginPage } from "../pages/login-page.js";

// Ручные тест-кейсы: TestOps «Демонстрация MCP», Feature «Авторизация»,
// Story «Обход формы входа».

test.beforeEach(async () => {
  await feature("Авторизация");
  await story("Обход формы входа");
});

test("Отображение и порядок элементов формы входа", async ({ guestPage }) => {
  await allureId("511350");
  const loginPage = new LoginPage(guestPage);

  await step("Открыть форму входа", async () => {
    await loginPage.goto();
  });

  await step("Проверить состав и порядок элементов формы", async () => {
    // TODO: проверить порядок «Логин» → «Пароль» → «Войти» (DOM-порядок).
    await expect(loginPage.form).toBeVisible();
    // TODO: проверить, что фокус стоит в поле «Логин».
  });
});

test("Обход формы по Tab", async ({ guestPage }) => {
  await allureId("511351");
  const loginPage = new LoginPage(guestPage);

  await step("Открыть форму входа", async () => {
    await loginPage.goto();
    await expect(loginPage.loginInput).toBeFocused();
  });

  await step("Последовательно нажимать Tab", async () => {
    // TODO: проверить порядок обхода «Логин» → «Пароль» → кнопка «Войти».
    await guestPage.keyboard.press("Tab");
  });
});
