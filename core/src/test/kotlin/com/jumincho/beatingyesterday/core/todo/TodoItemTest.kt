package com.jumincho.beatingyesterday.core.todo

import org.junit.jupiter.api.Assertions.assertFalse
import org.junit.jupiter.api.Assertions.assertTrue
import org.junit.jupiter.api.Test
import java.time.LocalDate

class TodoItemTest {

    private val today = LocalDate.of(2026, 9, 23)

    @Test
    fun `an open task from an earlier day is carried over`() {
        val task = TodoItem(1, "Read", createdOn = today.minusDays(2))

        assertFalse(task.isDone)
        assertTrue(task.isCarriedOverTo(today))
    }

    @Test
    fun `a task is not carried over to the day it was added`() {
        assertFalse(TodoItem(1, "Read", createdOn = today).isCarriedOverTo(today))
    }

    @Test
    fun `a completed task is done and no longer carried over`() {
        val task = TodoItem(1, "Read", createdOn = today.minusDays(2), completedOn = today)

        assertTrue(task.isDone)
        assertFalse(task.isCarriedOverTo(today))
    }
}
