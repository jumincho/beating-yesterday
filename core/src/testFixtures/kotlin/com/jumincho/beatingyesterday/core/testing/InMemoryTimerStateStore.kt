package com.jumincho.beatingyesterday.core.testing

import com.jumincho.beatingyesterday.core.focus.FocusTimerState
import com.jumincho.beatingyesterday.core.focus.TimerStateStore

/** In-memory [TimerStateStore]. */
class InMemoryTimerStateStore(var state: FocusTimerState = FocusTimerState.Idle) : TimerStateStore {
    override suspend fun read(): FocusTimerState = state

    override suspend fun write(state: FocusTimerState) {
        this.state = state
    }
}
