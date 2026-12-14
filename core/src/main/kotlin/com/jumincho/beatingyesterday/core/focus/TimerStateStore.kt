package com.jumincho.beatingyesterday.core.focus

/** Persists the [FocusTimerState] so a running session survives process death. */
interface TimerStateStore {
    /** The last written state, or [FocusTimerState.Idle] if there is none. */
    suspend fun read(): FocusTimerState

    /** Replaces the stored state. */
    suspend fun write(state: FocusTimerState)
}
