package com.jumincho.beatingyesterday.core.todo

import kotlinx.coroutines.flow.Flow
import java.time.LocalDate

/** Stores tasks. See [TodoItem] for how unfinished tasks carry over. */
interface TodoRepository {
    /**
     * The task list for [date]: tasks still open that were created on or before [date], followed by
     * the tasks completed on [date], each group oldest first.
     */
    fun observeTodos(date: LocalDate): Flow<List<TodoItem>>

    /** Number of tasks completed per day, for days with at least one completion. */
    fun observeDailyCompletions(): Flow<Map<LocalDate, Int>>

    /** Inserts [item] when its id is `0`, otherwise inserts or replaces the task with that id. */
    suspend fun saveTodo(item: TodoItem)

    /** Marks the task with [id] as completed on [completedOn], or as open again when `null`. */
    suspend fun setCompleted(id: Long, completedOn: LocalDate?)

    /** Deletes the task with [id], if any. */
    suspend fun deleteTodo(id: Long)
}
