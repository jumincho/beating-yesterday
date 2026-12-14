package com.jumincho.beatingyesterday.core.contest

import com.jumincho.beatingyesterday.core.focus.FocusSessionRepository
import com.jumincho.beatingyesterday.core.meal.MealRepository
import com.jumincho.beatingyesterday.core.todo.TodoRepository
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.combine
import java.time.LocalDate
import kotlin.time.Duration

/**
 * Per-day aggregates as produced by the repositories. Days missing from a map had nothing logged
 * for that metric.
 */
data class DailyTotals(
    val intakeKcal: Map<LocalDate, Int> = emptyMap(),
    val focusTime: Map<LocalDate, Duration> = emptyMap(),
    val tasksCompleted: Map<LocalDate, Int> = emptyMap(),
) {
    /** The earliest day with any data, or `null` if there is none. */
    val firstDate: LocalDate?
        get() = (intakeKcal.keys + focusTime.keys + tasksCompleted.keys).minOrNull()

    /** The [DailyRecord] for [date], empty if nothing was logged. */
    fun recordFor(date: LocalDate): DailyRecord = DailyRecord(
        date = date,
        intakeKcal = intakeKcal[date],
        focusTime = focusTime[date] ?: Duration.ZERO,
        tasksCompleted = tasksCompleted[date] ?: 0,
    )
}

/** The per-day aggregates of the meal, focus session and task repositories, kept up to date. */
fun observeDailyTotals(
    meals: MealRepository,
    focusSessions: FocusSessionRepository,
    todos: TodoRepository,
): Flow<DailyTotals> = combine(
    meals.observeDailyIntake(),
    focusSessions.observeDailyFocus(),
    todos.observeDailyCompletions(),
) { intake, focus, completions -> DailyTotals(intake, focus, completions) }
