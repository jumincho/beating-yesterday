package com.jumincho.beatingyesterday.ui.focus

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.progressSemantics
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.unit.dp
import com.jumincho.beatingyesterday.R
import com.jumincho.beatingyesterday.core.focus.TimerMode
import com.jumincho.beatingyesterday.ui.format.clockText
import kotlin.time.Duration

/** The time left (countdown) or elapsed (stopwatch) and the timer status, inside a progress ring. */
@Composable
internal fun TimerRing(state: FocusUiState) {
    val display = if (state.mode is TimerMode.Countdown) {
        clockText(state.remaining ?: Duration.ZERO, roundUp = true)
    } else {
        clockText(state.elapsed)
    }
    val status = stringResource(
        when (state.status) {
            TimerStatus.IDLE -> R.string.focus_status_ready
            TimerStatus.RUNNING -> R.string.focus_status_running
            TimerStatus.PAUSED -> R.string.focus_status_paused
        },
    )
    ProgressRing(
        progress = state.progress,
        modifier = Modifier
            .size(264.dp)
            .progressSemantics(state.progress)
            .semantics(mergeDescendants = true) { stateDescription = "$display, $status" },
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text(text = display, style = MaterialTheme.typography.displayMedium.copy(fontFeatureSettings = "tnum"))
            Text(
                text = status,
                style = MaterialTheme.typography.titleMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
    }
}
