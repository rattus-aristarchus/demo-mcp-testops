import { allureId, feature, step, story } from "allure-js-commons";
import { expect, test } from "../fixtures.js";
import { LoginPage } from "../pages/login-page.js";

// Ручные тест-кейсы: TestOps «Демонстрация MCP», Feature «Авторизация»,
// Story «Отправка формы».

test.beforeEach(async () => {
  await feature("Авторизация");
  await story("Отправка формы");
});

test("Кнопка активна при пустых полях", async ({ guestPage }) => {
  await allureId("511359");
  const loginPage = new LoginPage(guestPage);

  await step("Открыть форму входа", async () => {
    await loginPage.goto();
  });

  // Shared step «Очистить оба поля формы».
  await step("Очистить оба поля формы", async () => {
    await loginPage.clearFields();
  });

  await step("Посмотреть на кнопку «Войти»", async () => {
    // Кнопка активна, даже когда поля пусты.
    await expect(loginPage.submitButton).toBeEnabled();
  });
});

test("Отправка с пустыми полями", async ({ guestPage }) => {
  await allureId("511360");
  const loginPage = new LoginPage(guestPage);

  await step("Открыть форму входа", async () => {
    await loginPage.goto();
  });

  // Shared step «Очистить оба поля формы».
  await step("Очистить оба поля формы", async () => {
    await loginPage.clearFields();
  });

  // Shared step «Нажать кнопку «Войти»».
  await step("Нажать кнопку «Войти»", async () => {
    // TODO: убедиться через перехват запроса, что запрос не отправляется.
    await loginPage.submit();
  });

  await step("Проверить поведение формы после нажатия «Войти»", async () => {
    // Запрос не отправляется, фокус переходит в первое пустое поле.
    await expect(loginPage.loginError).toBeVisible();
    await expect(loginPage.loginInput).toBeFocused();
  });
});

test("Отправка с пустым паролем", async ({ guestPage }) => {
  await allureId("511361");
  const loginPage = new LoginPage(guestPage);

  await step("Открыть форму входа", async () => {
    await loginPage.goto();
  });

  await step(
    "Заполнить поле «Логин», поле «Пароль» оставить пустым",
    async () => {
      await loginPage.fillLogin("alice");
    },
  );

  // Shared step «Нажать кнопку «Войти»».
  await step("Нажать кнопку «Войти»", async () => {
    // TODO: убедиться через перехват запроса, что запрос не отправляется.
    await loginPage.submit();
  });

  await step("Проверить поведение формы после нажатия «Войти»", async () => {
    // Запрос не отправляется, фокус переходит в поле «Пароль».
    await expect(loginPage.passwordError).toBeVisible();
    await expect(loginPage.passwordInput).toBeFocused();
  });
});

test("Отправка по Enter", async ({ guestPage }) => {
  await allureId("511362");
  const loginPage = new LoginPage(guestPage);

  await step("Открыть форму входа", async () => {
    await loginPage.goto();
  });

  // Shared step «Заполнить оба поля формы». Несуществующий логин: форма
  // остаётся на месте (401, без перехода) после отправки по Enter.
  await step("Заполнить оба поля формы", async () => {
    await loginPage.fillLogin("no-such-user");
    await loginPage.fillPassword("any-password");
  });

  await step("Нажать Enter в поле «Логин»", async () => {
    await loginPage.loginInput.press("Enter");
    // TODO: проверить, что форма отправилась (переход/запрос).
  });

  // Shared step «Заполнить оба поля формы».
  await step("Заполнить оба поля формы", async () => {
    await loginPage.fillLogin("no-such-user");
    await loginPage.fillPassword("any-password");
  });

  await step("Нажать Enter в поле «Пароль»", async () => {
    await loginPage.passwordInput.press("Enter");
    // TODO: проверить, что форма отправилась (переход/запрос).
  });
});

test("Повторное нажатие во время отправки", async ({ guestPage }) => {
  await allureId("511363");
  const loginPage = new LoginPage(guestPage);

  await step("Открыть форму входа", async () => {
    await loginPage.goto();
  });

  // Shared steps «Заполнить оба поля формы» и «Нажать кнопку «Войти»».
  await step("Заполнить оба поля формы", async () => {
    await loginPage.fillLogin("alice");
    await loginPage.fillPassword("password123");
  });

  await step("Нажать кнопку «Войти»", async () => {
    await loginPage.submit();
  });

  await step("Проверить состояние формы во время отправки", async () => {
    // TODO: задержать ответ сервера (route) и проверить, что кнопка
    // недоступна и показывает индикатор загрузки, поля недоступны.
  });

  await step(
    "Пока идёт отправка, нажать кнопку или Enter повторно",
    async () => {
      // TODO: убедиться, что второй запрос не отправляется.
    },
  );
});
