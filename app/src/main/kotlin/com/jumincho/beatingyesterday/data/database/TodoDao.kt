package com.jumincho.beatingyesterday.data.database

import androidx.room.Dao
import androidx.room.Query
import androidx.room.Upsert
import kotlinx.coroutines.flow.Flow
import java.time.LocalDate

/** Access to the `todos` table. */
@Dao
interface TodoDao {
    /** Open tasks created on or before [date], then tasks completed on [date]. */
    @Query(
        """
        SELECT * FROM todos
        WHERE (completed_on IS NULL AND created_on <= :date) OR completed_on = :date
        ORDER BY completed_on IS NOT NULL, id
        """,
    )
    fun observeForDate(date: LocalDate): Flow<List<TodoEntity>>

    @Query(
        """
        SELECT completed_on AS date, COUNT(*) AS count FROM todos
        WHERE completed_on IS NOT NULL
        GROUP BY completed_on
        """,
    )
    fun observeDailyCompletions(): Flow<List<DailyCompletions>>

    @Upsert
    suspend fun upsert(todo: TodoEntity)

    @Query("UPDATE todos SET completed_on = :completedOn WHERE id = :id")
    suspend fun setCompletedOn(id: Long, completedOn: LocalDate?)

    @Query("DELETE FROM todos WHERE id = :id")
    suspend fun deleteById(id: Long)
}

/** Tasks completed on [date]. */
data class DailyCompletions(val date: LocalDate, val count: Int)
