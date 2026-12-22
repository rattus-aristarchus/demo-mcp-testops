import { allureId, feature, step, story } from "allure-js-commons";
import { expect, test } from "../fixtures.js";
import { LoginPage } from "../pages/login-page.js";

// Ручные тест-кейсы: TestOps «Демонстрация MCP», Feature «Авторизация»,
// Story «Заполнение полей».

test.beforeEach(async () => {
  await feature("Авторизация");
  await story("Заполнение полей");
});

test("Максимальная длина логина", async ({ guestPage }) => {
  await allureId("511352");
  const loginPage = new LoginPage(guestPage);

  await step("Открыть форму входа", async () => {
    await loginPage.goto();
  });

  await step("Ввести в поле «Логин» 65 и более символов", async () => {
    // TODO: проверить, что в поле не больше 64 символов.
    await loginPage.fillLogin("a".repeat(65));
  });
});

test("Логин: обрезка пробелов по краям", async ({ guestPage }) => {
  await allureId("511353");
  const loginPage = new LoginPage(guestPage);

  await step("Открыть форму входа", async () => {
    await loginPage.goto();
  });

  await step("Ввести в «Логин» значение с пробелами по краям", async () => {
    // TODO: перехватить тело запроса к /api/login и проверить, что
    // пробелы по краям обрезаны.
    await loginPage.fillLogin("  user  ");
  });
});

test("Максимальная длина пароля", async ({ guestPage }) => {
  await allureId("511354");
  const loginPage = new LoginPage(guestPage);

  await step("Открыть форму входа", async () => {
    await loginPage.goto();
  });

  await step("Ввести в поле «Пароль» 129 и более символов", async () => {
    // TODO: проверить, что ввод ограничен 128 символами.
    await loginPage.fillPassword("a".repeat(129));
  });
});

test("Пароль: пробелы сохраняются", async ({ guestPage }) => {
  await allureId("511355");
  const loginPage = new LoginPage(guestPage);

  await step("Открыть форму входа", async () => {
    await loginPage.goto();
  });

  await step("Ввести пароль с пробелами внутри и по краям", async () => {
    // TODO: перехватить тело запроса к /api/login и проверить, что
    // пробелы сохранились.
    await loginPage.fillPassword(" pa ss ");
  });
});

test("Маскировка пароля", async ({ guestPage }) => {
  await allureId("511356");
  const loginPage = new LoginPage(guestPage);

  await step("Открыть форму входа", async () => {
    await loginPage.goto();
  });

  await step("Ввести символы в поле «Пароль»", async () => {
    await loginPage.fillPassword("secret");
    // Тип поля password — символы скрыты маской.
    await expect(loginPage.passwordInput).toHaveAttribute("type", "password");
  });
});

test("Валидация только при отправке", async ({ guestPage }) => {
  await allureId("511357");
  const loginPage = new LoginPage(guestPage);

  await step("Открыть форму входа", async () => {
    await loginPage.goto();
  });

  // Shared step «Очистить оба поля формы».
  await step("Очистить оба поля формы", async () => {
    await loginPage.clearFields();
  });

  await step("Перемещать фокус между полями, не отправляя форму", async () => {
    await loginPage.loginInput.focus();
    await loginPage.passwordInput.focus();
    // Ошибки не показываются до отправки формы.
    await expect(loginPage.loginError).toBeHidden();
    await expect(loginPage.passwordError).toBeHidden();
  });
});

test("Состояние фокуса поля", async ({ guestPage }) => {
  await allureId("511358");
  const loginPage = new LoginPage(guestPage);

  await step("Открыть форму входа", async () => {
    await loginPage.goto();
  });

  await step(
    "По очереди установить фокус в поле «Логин» и в поле «Пароль»",
    async () => {
      // TODO: проверить визуальное состояние фокуса (CSS-класс/стиль).
      await loginPage.loginInput.focus();
      await expect(loginPage.loginInput).toBeFocused();
      await loginPage.passwordInput.focus();
      await expect(loginPage.passwordInput).toBeFocused();
    },
  );
});
