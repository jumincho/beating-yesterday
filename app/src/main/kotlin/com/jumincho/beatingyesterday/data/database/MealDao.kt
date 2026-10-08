package com.jumincho.beatingyesterday.data.database

import androidx.room.ColumnInfo
import androidx.room.Dao
import androidx.room.Query
import androidx.room.Upsert
import kotlinx.coroutines.flow.Flow
import java.time.LocalDate

/** Access to the `meals` table. */
@Dao
interface MealDao {
    @Query("SELECT * FROM meals WHERE date = :date ORDER BY id")
    fun observeByDate(date: LocalDate): Flow<List<MealEntity>>

    @Query("SELECT date, SUM(kcal) AS total_kcal FROM meals GROUP BY date")
    fun observeDailyTotals(): Flow<List<DailyKcal>>

    @Query("SELECT * FROM meals WHERE id = :id")
    suspend fun findById(id: Long): MealEntity?

    @Upsert
    suspend fun upsert(meal: MealEntity)

    @Query("DELETE FROM meals WHERE id = :id")
    suspend fun deleteById(id: Long)
}

/** Calories eaten on [date]. */
data class DailyKcal(val date: LocalDate, @ColumnInfo(name = "total_kcal") val totalKcal: Int)
