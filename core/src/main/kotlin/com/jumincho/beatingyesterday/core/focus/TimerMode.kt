package com.jumincho.beatingyesterday.core.focus

import kotlin.time.Duration
import kotlin.time.Duration.Companion.hours
import kotlin.time.Duration.Companion.minutes

/** How the focus timer counts. */
sealed interface TimerMode {

    /** Counts down from [duration] and completes, recording a session, when it reaches zero. */
    data class Countdown(val duration: Duration) : TimerMode {
        init {
            require(duration in MIN_DURATION..MAX_DURATION) {
                "duration must be within $MIN_DURATION..$MAX_DURATION but was $duration"
            }
        }

        companion object {
            /** Shortest countdown that can be set. */
            val MIN_DURATION: Duration = 1.minutes

            /** Longest countdown that can be set. */
            val MAX_DURATION: Duration = 3.hours

            /** Durations offered as one-tap presets. */
            val PRESETS: List<Duration> = listOf(25.minutes, 50.minutes)
        }
    }

    /** Counts up until stopped. */
    data object Stopwatch : TimerMode
}
