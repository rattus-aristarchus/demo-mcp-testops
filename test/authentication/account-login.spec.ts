import { allureId, feature, step, story } from "allure-js-commons";
import { expect, test } from "../fixtures.js";
import { LoginPage } from "../pages/login-page.js";

// Ручные тест-кейсы: TestOps «Демонстрация MCP», Feature «Авторизация»,
// Story «Вход в аккаунт».

test.beforeEach(async () => {
  await feature("Авторизация");
  await story("Вход в аккаунт");
});

test("Успешный вход", async ({ guestPage }) => {
  await allureId("511364");
  const loginPage = new LoginPage(guestPage);

  await step("Открыть форму входа", async () => {
    await loginPage.goto();
  });

  // Shared step «Заполнить оба поля формы».
  await step("Заполнить оба поля формы", async () => {
    await loginPage.fillLogin("alice");
    await loginPage.fillPassword("password123");
  });

  await step(
    "Ввести валидную пару логин/пароль и отправить форму",
    async () => {
      await loginPage.submit();
      // Происходит вход; если был returnUrl — открывается та страница, иначе главная.
      // TODO: проверить переход на страницу returnUrl, если пользователя
      // перенаправили на вход.
      await expect(guestPage).toHaveURL(/\/home$/);
    },
  );
});
