package com.jumincho.beatingyesterday.data.database

import com.jumincho.beatingyesterday.core.focus.FocusSession
import com.jumincho.beatingyesterday.core.focus.FocusSessionRepository
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import java.time.LocalDate
import kotlin.time.Duration
import kotlin.time.Duration.Companion.milliseconds

/** [FocusSessionRepository] backed by Room. */
class RoomFocusSessionRepository(private val dao: FocusSessionDao) : FocusSessionRepository {

    override fun observeSessions(date: LocalDate): Flow<List<FocusSession>> =
        dao.observeByDate(date).map { rows -> rows.map { it.toModel() } }

    override fun observeDailyFocus(): Flow<Map<LocalDate, Duration>> =
        dao.observeDailyTotals().map { rows -> rows.associate { it.date to it.totalMillis.milliseconds } }

    override suspend fun saveSession(session: FocusSession) {
        dao.upsert(session.toEntity())
    }

    override suspend fun deleteSession(id: Long) {
        dao.deleteById(id)
    }

    private fun FocusSessionEntity.toModel() = FocusSession(
        id = id,
        date = date,
        startedAt = startedAt,
        endedAt = endedAt,
        duration = durationMillis.milliseconds,
    )

    private fun FocusSession.toEntity() = FocusSessionEntity(
        id = id,
        date = date,
        startedAt = startedAt,
        endedAt = endedAt,
        durationMillis = duration.inWholeMilliseconds,
    )
}
