package com.jumincho.beatingyesterday.core.testing

import com.jumincho.beatingyesterday.core.todo.TodoItem
import com.jumincho.beatingyesterday.core.todo.TodoRepository
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.update
import java.time.LocalDate

/** In-memory [TodoRepository] with the same carry-over rules as the real one. */
class FakeTodoRepository(initial: List<TodoItem> = emptyList()) : TodoRepository {
    private val todos = MutableStateFlow(initial)
    private var nextId = (initial.maxOfOrNull { it.id } ?: 0) + 1

    /** Every stored task. */
    val all: List<TodoItem> get() = todos.value

    override fun observeTodos(date: LocalDate): Flow<List<TodoItem>> = todos.map { list ->
        val open = list.filter { it.completedOn == null && !it.createdOn.isAfter(date) }.sortedBy { it.id }
        val done = list.filter { it.completedOn == date }.sortedBy { it.id }
        open + done
    }

    override fun observeDailyCompletions(): Flow<Map<LocalDate, Int>> = todos.map { list ->
        list.mapNotNull { it.completedOn }.groupingBy { it }.eachCount()
    }

    override suspend fun saveTodo(item: TodoItem) {
        val stored = if (item.id == 0L) item.copy(id = nextId++) else item
        todos.update { list -> list.filterNot { it.id == stored.id } + stored }
    }

    override suspend fun setCompleted(id: Long, completedOn: LocalDate?) {
        todos.update { list -> list.map { if (it.id == id) it.copy(completedOn = completedOn) else it } }
    }

    override suspend fun deleteTodo(id: Long) {
        todos.update { list -> list.filterNot { it.id == id } }
    }
}
