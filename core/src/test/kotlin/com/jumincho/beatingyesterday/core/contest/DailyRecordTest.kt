package com.jumincho.beatingyesterday.core.contest

import org.junit.jupiter.api.Assertions.assertFalse
import org.junit.jupiter.api.Assertions.assertTrue
import org.junit.jupiter.api.Test
import java.time.LocalDate
import kotlin.time.Duration
import kotlin.time.Duration.Companion.minutes

class DailyRecordTest {

    private val today = LocalDate.of(2026, 9, 23)

    @Test
    fun `knows whether anything was logged`() {
        assertFalse(DailyRecord(today).hasActivity)
        assertFalse(DailyRecord(today, focusTime = Duration.ZERO, tasksCompleted = 0).hasActivity)
        assertTrue(DailyRecord(today, intakeKcal = 0).hasActivity)
        assertTrue(DailyRecord(today, focusTime = 1.minutes).hasActivity)
        assertTrue(DailyRecord(today, tasksCompleted = 1).hasActivity)
    }
}
