import { allureId, feature, step, story } from "allure-js-commons";
import { expect, test } from "../fixtures.js";
import { LoginPage } from "../pages/login-page.js";

// Ручные тест-кейсы: TestOps «Демонстрация MCP», Feature «Авторизация»,
// Story «Обработка ошибок входа».

test.beforeEach(async () => {
  await feature("Авторизация");
  await story("Обработка ошибок входа");
});

test("Неверная пара логин/пароль", async ({ guestPage }) => {
  await allureId("511365");
  const loginPage = new LoginPage(guestPage);

  await step("Открыть форму входа", async () => {
    await loginPage.goto();
  });

  // Shared step «Заполнить оба поля формы».
  await step("Заполнить оба поля формы", async () => {
    await loginPage.fillLogin("alice");
    await loginPage.fillPassword("wrong-password");
  });

  await step(
    "Ввести существующий логин и неверный пароль, отправить форму",
    async () => {
      await loginPage.submit();
    },
  );

  await step("Проверить поведение формы после нажатия «Войти»", async () => {
    // Над кнопкой «Войти» сообщение «Неверный логин или пароль»;
    // логин сохраняется, пароль очищается, фокус в поле «Пароль».
    await expect(loginPage.formError).toHaveText("Неверный логин или пароль");
    await expect(loginPage.loginInput).toHaveValue("alice");
    await expect(loginPage.passwordInput).toHaveValue("");
    await expect(loginPage.passwordInput).toBeFocused();
  });
});

test("Несуществующий логин", async ({ guestPage }) => {
  await allureId("511366");
  const loginPage = new LoginPage(guestPage);

  await step("Открыть форму входа", async () => {
    await loginPage.goto();
  });

  // Shared step «Заполнить оба поля формы».
  await step("Заполнить оба поля формы", async () => {
    await loginPage.fillLogin("no-such-user");
    await loginPage.fillPassword("any-password");
  });

  await step(
    "Ввести несуществующий логин и любой пароль, отправить форму",
    async () => {
      await loginPage.submit();
    },
  );

  await step("Проверить поведение формы после нажатия «Войти»", async () => {
    // Сообщение такое же, как для неверного пароля существующего логина:
    // по ответу нельзя узнать, существует ли логин.
    await expect(loginPage.formError).toHaveText("Неверный логин или пароль");
  });
});

test("Нет сети / ошибка сервера / таймаут 10 секунд", async ({ guestPage }) => {
  await allureId("511369");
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
    "Отключить сеть (или имитировать ответ 5xx / задержку более 10 секунд) и отправить форму",
    async () => {
      // Имитация обрыва сети: запрос к /api/login не доходит до сервера.
      // TODO: добавить варианты 5xx (route.fulfill) и задержки > 10 с.
      await guestPage.route("**/api/login", (route) => route.abort());
      await loginPage.submit();
    },
  );

  await step("Проверить поведение формы после нажатия «Войти»", async () => {
    // Сообщение «Не удалось войти. Попробуйте ещё раз»;
    // значения обоих полей сохраняются.
    await expect(loginPage.formError).toHaveText(
      "Не удалось войти. Попробуйте ещё раз",
    );
    await expect(loginPage.loginInput).toHaveValue("alice");
    await expect(loginPage.passwordInput).toHaveValue("password123");
  });
});

test("Размещение сообщений об ошибках", async ({ guestPage }) => {
  await allureId("511370");
  const loginPage = new LoginPage(guestPage);

  await step("Открыть форму входа", async () => {
    await loginPage.goto();
  });

  await step("Отправить форму с пустым логином", async () => {
    await loginPage.fillPassword("password123");
    await loginPage.submit();
    // Ошибка поля — под полем.
    await expect(loginPage.loginError).toHaveText("Введите логин");
  });

  await step("Отправить форму с пустым паролем", async () => {
    await loginPage.clearFields();
    await loginPage.fillLogin("alice");
    await loginPage.submit();
    // Ошибка поля — под полем.
    await expect(loginPage.passwordError).toHaveText("Введите пароль");
  });

  await step("Отправить форму с неверной парой логин/пароль", async () => {
    await loginPage.fillPassword("wrong-password");
    await loginPage.submit();
    // Ошибка входа — над кнопкой «Войти».
    await expect(loginPage.formError).toHaveText("Неверный логин или пароль");
  });
});
