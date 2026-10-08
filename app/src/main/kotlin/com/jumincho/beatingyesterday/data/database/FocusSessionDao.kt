package com.jumincho.beatingyesterday.data.database

import androidx.room.ColumnInfo
import androidx.room.Dao
import androidx.room.Query
import androidx.room.Upsert
import kotlinx.coroutines.flow.Flow
import java.time.LocalDate

/** Access to the `focus_sessions` table. */
@Dao
interface FocusSessionDao {
    @Query("SELECT * FROM focus_sessions WHERE date = :date ORDER BY started_at")
    fun observeByDate(date: LocalDate): Flow<List<FocusSessionEntity>>

    @Query("SELECT date, SUM(duration_ms) AS total_ms FROM focus_sessions GROUP BY date")
    fun observeDailyTotals(): Flow<List<DailyFocus>>

    @Upsert
    suspend fun upsert(session: FocusSessionEntity)

    @Query("DELETE FROM focus_sessions WHERE id = :id")
    suspend fun deleteById(id: Long)
}

/** Focused milliseconds on [date]. */
data class DailyFocus(val date: LocalDate, @ColumnInfo(name = "total_ms") val totalMillis: Long)
