package com.jumincho.beatingyesterday.core.contest

import com.jumincho.beatingyesterday.core.focus.FocusSession
import com.jumincho.beatingyesterday.core.meal.MealEntry
import com.jumincho.beatingyesterday.core.meal.MealType
import com.jumincho.beatingyesterday.core.testing.FakeFocusSessionRepository
import com.jumincho.beatingyesterday.core.testing.FakeMealRepository
import com.jumincho.beatingyesterday.core.testing.FakeTodoRepository
import com.jumincho.beatingyesterday.core.todo.TodoItem
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.test.runTest
import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.Assertions.assertNull
import org.junit.jupiter.api.Test
import java.time.Instant
import java.time.LocalDate
import kotlin.time.Duration.Companion.minutes

class DailyTotalsTest {

    private val today = LocalDate.of(2026, 9, 23)
    private val yesterday = today.minusDays(1)

    @Test
    fun `a day without data has an empty record`() {
        assertEquals(DailyRecord(today), DailyTotals().recordFor(today))
    }

    @Test
    fun `the first date is the earliest day with any data`() {
        val totals = DailyTotals(
            intakeKcal = mapOf(today to 1_800),
            focusTime = mapOf(yesterday to 25.minutes),
            tasksCompleted = mapOf(today.minusDays(3) to 1),
        )

        assertEquals(today.minusDays(3), totals.firstDate)
        assertNull(DailyTotals().firstDate)
    }

    @Test
    fun `combines the per-day aggregates of the three repositories`() = runTest {
        val startedAt = Instant.parse("2026-09-22T00:00:00Z")
        val meals = FakeMealRepository(
            listOf(
                MealEntry(1, today, MealType.LUNCH, "Bibimbap", 560),
                MealEntry(2, today, MealType.DINNER, "Salad", 240),
            ),
        )
        val sessions = FakeFocusSessionRepository(
            listOf(FocusSession(1, yesterday, startedAt, startedAt.plusSeconds(1_500), 25.minutes)),
        )
        val todos = FakeTodoRepository(listOf(TodoItem(1, "Read", createdOn = yesterday, completedOn = today)))

        val totals = observeDailyTotals(meals, sessions, todos).first()

        assertEquals(DailyRecord(today, intakeKcal = 800, tasksCompleted = 1), totals.recordFor(today))
        assertEquals(DailyRecord(yesterday, focusTime = 25.minutes), totals.recordFor(yesterday))
    }
}
