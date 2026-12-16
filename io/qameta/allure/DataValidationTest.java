package io.qameta.allure;

import io.qameta.allure.Allure;
import io.qameta.allure.AllureId;
import io.qameta.allure.Feature;
import io.qameta.allure.Features;
import io.qameta.allure.Owner;
import io.qameta.allure.Stories;
import io.qameta.allure.Story;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Tags;
import org.junit.jupiter.api.Test;

public class DataValidationTest {

    @Test
    @AllureId("425428")
    @DisplayName("Validate user input data")
    @Owner("data-specialist")
    @Features({
        @Feature("Data Validation"),
    })
    @Stories({
        @Story("Data validation functionality"),
        @Story("Input validation"),
    })
    @Tags({
        @Tag("data"),
        @Tag("validation"),
        @Tag("web"),
    })
    public void shouldValidateUserInputData() {
        Allure.label("suite", "io.qameta.allure.DataValidationTest");
        Allure.label("tag", "data");
        Allure.label("tag", "validation");
        Allure.label("tag", "web");
    }

}
