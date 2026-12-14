package com.jumincho.beatingyesterday.core.focus

import kotlinx.coroutines.flow.Flow
import java.time.LocalDate
import kotlin.time.Duration

/** Stores finished focus sessions. */
interface FocusSessionRepository {
    /** Sessions that started on [date], oldest first. */
    fun observeSessions(date: LocalDate): Flow<List<FocusSession>>

    /** Total focused time per day, for days with at least one session. */
    fun observeDailyFocus(): Flow<Map<LocalDate, Duration>>

    /** Inserts [session] when its id is `0`, otherwise inserts or replaces the session with that id. */
    suspend fun saveSession(session: FocusSession)

    /** Deletes the session with [id], if any. */
    suspend fun deleteSession(id: Long)
}
