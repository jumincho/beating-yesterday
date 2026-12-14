package com.jumincho.beatingyesterday.core.testing

import com.jumincho.beatingyesterday.core.meal.MealEntry
import com.jumincho.beatingyesterday.core.meal.MealRepository
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.update
import java.time.LocalDate

/** In-memory [MealRepository] that assigns ids like an auto-increment column. */
class FakeMealRepository(initial: List<MealEntry> = emptyList()) : MealRepository {
    private val meals = MutableStateFlow(initial)
    private var nextId = (initial.maxOfOrNull { it.id } ?: 0) + 1

    /** Every stored meal. */
    val all: List<MealEntry> get() = meals.value

    override fun observeMeals(date: LocalDate): Flow<List<MealEntry>> =
        meals.map { list -> list.filter { it.date == date }.sortedBy { it.id } }

    override fun observeDailyIntake(): Flow<Map<LocalDate, Int>> =
        meals.map { list -> list.groupBy { it.date }.mapValues { (_, day) -> day.sumOf { it.kcal } } }

    override suspend fun getMeal(id: Long): MealEntry? = meals.value.firstOrNull { it.id == id }

    override suspend fun saveMeal(meal: MealEntry) {
        val stored = if (meal.id == 0L) meal.copy(id = nextId++) else meal
        meals.update { list -> list.filterNot { it.id == stored.id } + stored }
    }

    override suspend fun deleteMeal(id: Long) {
        meals.update { list -> list.filterNot { it.id == id } }
    }
}
