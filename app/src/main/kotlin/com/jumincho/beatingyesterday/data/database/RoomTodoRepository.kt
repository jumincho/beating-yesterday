package com.jumincho.beatingyesterday.data.database

import com.jumincho.beatingyesterday.core.todo.TodoItem
import com.jumincho.beatingyesterday.core.todo.TodoRepository
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import java.time.LocalDate

/** [TodoRepository] backed by Room. */
class RoomTodoRepository(private val dao: TodoDao) : TodoRepository {

    override fun observeTodos(date: LocalDate): Flow<List<TodoItem>> =
        dao.observeForDate(date).map { rows -> rows.map { it.toModel() } }

    override fun observeDailyCompletions(): Flow<Map<LocalDate, Int>> =
        dao.observeDailyCompletions().map { rows -> rows.associate { it.date to it.count } }

    override suspend fun saveTodo(item: TodoItem) {
        dao.upsert(item.toEntity())
    }

    override suspend fun setCompleted(id: Long, completedOn: LocalDate?) {
        dao.setCompletedOn(id, completedOn)
    }

    override suspend fun deleteTodo(id: Long) {
        dao.deleteById(id)
    }

    private fun TodoEntity.toModel() =
        TodoItem(id = id, title = title, createdOn = createdOn, completedOn = completedOn)

    private fun TodoItem.toEntity() =
        TodoEntity(id = id, title = title, createdOn = createdOn, completedOn = completedOn)
}
