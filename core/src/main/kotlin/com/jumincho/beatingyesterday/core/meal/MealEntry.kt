package com.jumincho.beatingyesterday.core.meal

import java.time.LocalDate

/**
 * One logged food or meal.
 *
 * @property id storage identifier, or `0` for an entry that has not been saved yet.
 * @property date the local day the meal was eaten on.
 * @property kcal energy in kilocalories, never negative.
 */
data class MealEntry(val id: Long = 0, val date: LocalDate, val type: MealType, val name: String, val kcal: Int)
