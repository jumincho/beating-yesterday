package com.jumincho.beatingyesterday.core.meal

import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.params.ParameterizedTest
import org.junit.jupiter.params.provider.CsvSource
import java.time.LocalTime

class MealTypeTest {

    @ParameterizedTest(name = "{0} suggests {1}")
    @CsvSource(
        "00:00, BREAKFAST",
        "10:29, BREAKFAST",
        "10:30, LUNCH",
        "14:59, LUNCH",
        "15:00, DINNER",
        "20:59, DINNER",
        "21:00, SNACK",
        "23:59, SNACK",
    )
    fun `suggests the meal for the time of day`(time: LocalTime, expected: MealType) {
        assertEquals(expected, MealType.suggestedFor(time))
    }
}
