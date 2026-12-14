package com.jumincho.beatingyesterday.core.testing

import com.jumincho.beatingyesterday.core.focus.FocusSession
import com.jumincho.beatingyesterday.core.focus.FocusSessionRepository
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.update
import java.time.LocalDate
import kotlin.time.Duration

/** In-memory [FocusSessionRepository] that assigns ids like an auto-increment column. */
class FakeFocusSessionRepository(initial: List<FocusSession> = emptyList()) : FocusSessionRepository {
    private val sessions = MutableStateFlow(initial)
    private var nextId = (initial.maxOfOrNull { it.id } ?: 0) + 1

    /** Every stored session. */
    val all: List<FocusSession> get() = sessions.value

    override fun observeSessions(date: LocalDate): Flow<List<FocusSession>> =
        sessions.map { list -> list.filter { it.date == date }.sortedBy { it.startedAt } }

    override fun observeDailyFocus(): Flow<Map<LocalDate, Duration>> = sessions.map { list ->
        list.groupBy { it.date }.mapValues { (_, day) -> day.fold(Duration.ZERO) { sum, s -> sum + s.duration } }
    }

    override suspend fun saveSession(session: FocusSession) {
        val stored = if (session.id == 0L) session.copy(id = nextId++) else session
        sessions.update { list -> list.filterNot { it.id == stored.id } + stored }
    }

    override suspend fun deleteSession(id: Long) {
        sessions.update { list -> list.filterNot { it.id == id } }
    }
}
