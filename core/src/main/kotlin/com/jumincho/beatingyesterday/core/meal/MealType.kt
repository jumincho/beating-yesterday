package com.jumincho.beatingyesterday.core.meal

import java.time.LocalTime

/** The slot of the day a meal belongs to, in display order. */
enum class MealType {
    BREAKFAST,
    LUNCH,
    DINNER,
    SNACK,
    ;

    companion object {
        /**
         * The meal most likely being logged at [time]: breakfast before 10:30, lunch before 15:00,
         * dinner before 21:00 and a snack after that.
         */
        fun suggestedFor(time: LocalTime): MealType = when {
            time < LocalTime.of(10, 30) -> BREAKFAST
            time < LocalTime.of(15, 0) -> LUNCH
            time < LocalTime.of(21, 0) -> DINNER
            else -> SNACK
        }
    }
}
