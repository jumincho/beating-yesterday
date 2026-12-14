package com.jumincho.beatingyesterday.core.meal

import kotlinx.coroutines.flow.Flow
import java.time.LocalDate

/** Stores logged meals. */
interface MealRepository {
    /** Meals eaten on [date], in the order they were logged. */
    fun observeMeals(date: LocalDate): Flow<List<MealEntry>>

    /** Total calories per day, for days with at least one meal. */
    fun observeDailyIntake(): Flow<Map<LocalDate, Int>>

    /** The meal with [id], or `null` if it does not exist. */
    suspend fun getMeal(id: Long): MealEntry?

    /** Inserts [meal] when its id is `0`, otherwise inserts or replaces the meal with that id. */
    suspend fun saveMeal(meal: MealEntry)

    /** Deletes the meal with [id], if any. */
    suspend fun deleteMeal(id: Long)
}
