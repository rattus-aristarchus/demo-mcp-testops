import { allureId, feature, step, story } from "allure-js-commons";
import { expect, test } from "../fixtures.js";
import { LoginPage } from "../pages/login-page.js";

// Ручные тест-кейсы: TestOps «Демонстрация MCP», Feature «Авторизация»,
// Story «Блокировка по неудачным попыткам».

test.beforeEach(async () => {
  await feature("Авторизация");
  await story("Блокировка по неудачным попыткам");
});

test("Блокировка после 5 неудачных попыток", async ({ guestPage }) => {
  await allureId("511367");
  const loginPage = new LoginPage(guestPage);

  await step("Открыть форму входа", async () => {
    await loginPage.goto();
  });

  // Shared step «Заполнить оба поля формы». Логин «mallory» — выделенный
  // несуществующий аккаунт, чтобы блокировка на 15 минут не мешала другим
  // тестам, использующим «alice».
  await step("Заполнить оба поля формы", async () => {
    await loginPage.fillLogin("mallory");
    await loginPage.fillPassword("wrong-password");
  });

  await step(
    "Для одного логина отправить неверную пару 5 раз подряд",
    async () => {
      for (let attempt = 0; attempt < 4; attempt += 1) {
        await loginPage.submit();
        await expect(loginPage.formError).toHaveText(
          "Неверный логин или пароль",
        );
        await loginPage.fillPassword("wrong-password");
      }
      await loginPage.submit();
      // На 5-й попытке вход для этого логина блокируется на 15 минут.
      await expect(loginPage.formError).toHaveText(
        "Слишком много попыток. Попробуйте через 15 минут",
      );
    },
  );

  await step(
    "В течение 15 минут отправить корректную пару для этого логина",
    async () => {
      await loginPage.fillLogin("mallory");
      await loginPage.fillPassword("password123");
      await loginPage.submit();
      // Вход для этого логина заблокирован, вход не происходит.
      // TODO: проверить, что форма осталась на месте и ошибка блокировки
      // не сменилась на успешный вход.
    },
  );
});

test("Блокировка применяется к одному логину", async ({ guestPage }) => {
  await allureId("511368");
  const loginPage = new LoginPage(guestPage);

  await step(
    "Получить блокировку на логине A (5 неудачных попыток подряд)",
    async () => {
      await loginPage.goto();
      // Shared step «Заполнить оба поля формы». Логин «mallory» — выделенный
      // несуществующий аккаунт, чтобы блокировка не мешала другим тестам.
      await loginPage.fillLogin("mallory");
      await loginPage.fillPassword("wrong-password");
      for (let attempt = 0; attempt < 5; attempt += 1) {
        await loginPage.submit();
        await loginPage.fillLogin("mallory");
        await loginPage.fillPassword("wrong-password");
      }
      await expect(loginPage.formError).toHaveText(
        "Слишком много попыток. Попробуйте через 15 минут",
      );
    },
  );

  await step("Войти с другим логином B", async () => {
    // Shared step «Заполнить оба поля формы».
    await loginPage.fillLogin("carol");
    await loginPage.fillPassword("password456");
    await loginPage.submit();
    // Вход с логином B работает, блокировка на него не распространяется.
    // TODO: проверить переход на главную /home.html.
  });
});
