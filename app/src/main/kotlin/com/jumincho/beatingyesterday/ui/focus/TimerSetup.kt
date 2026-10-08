package com.jumincho.beatingyesterday.ui.focus

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SegmentedButton
import androidx.compose.material3.SegmentedButtonDefaults
import androidx.compose.material3.SingleChoiceSegmentedButtonRow
import androidx.compose.material3.Slider
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.unit.dp
import com.jumincho.beatingyesterday.R
import com.jumincho.beatingyesterday.core.focus.TimerMode
import com.jumincho.beatingyesterday.ui.format.durationText
import kotlin.math.roundToInt
import kotlin.time.Duration
import kotlin.time.Duration.Companion.minutes

// Bounds and step of a custom countdown length, in minutes.
internal const val CUSTOM_MIN_MINUTES = 5
private const val CUSTOM_MAX_MINUTES = 180
private const val CUSTOM_STEP_MINUTES = 5

/** Switches the next session between the countdown timer and the stopwatch. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
internal fun ModeSelector(
    isCountdown: Boolean,
    enabled: Boolean,
    onSelectTimer: () -> Unit,
    onSelectStopwatch: () -> Unit,
) {
    SingleChoiceSegmentedButtonRow(modifier = Modifier.fillMaxWidth()) {
        SegmentedButton(
            selected = isCountdown,
            onClick = onSelectTimer,
            shape = SegmentedButtonDefaults.itemShape(index = 0, count = 2),
            enabled = enabled,
            label = { Text(stringResource(R.string.focus_mode_timer)) },
        )
        SegmentedButton(
            selected = !isCountdown,
            onClick = onSelectStopwatch,
            shape = SegmentedButtonDefaults.itemShape(index = 1, count = 2),
            enabled = enabled,
            label = { Text(stringResource(R.string.focus_mode_stopwatch)) },
        )
    }
}

/** The preset countdown lengths, plus a chip that offers a custom length. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
internal fun DurationPicker(selected: Duration, onPreset: (Duration) -> Unit, onCustom: () -> Unit) {
    val isCustom = selected !in TimerMode.Countdown.PRESETS
    FlowRow(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
    ) {
        TimerMode.Countdown.PRESETS.forEach { preset ->
            FilterChip(
                selected = selected == preset,
                onClick = { onPreset(preset) },
                label = { Text(durationText(preset)) },
            )
        }
        FilterChip(
            selected = isCustom,
            onClick = onCustom,
            label = {
                Text(
                    if (isCustom) {
                        stringResource(R.string.focus_custom_selected, durationText(selected))
                    } else {
                        stringResource(R.string.focus_custom)
                    },
                )
            },
        )
    }
}

/** Asks for a custom countdown length, in steps of [CUSTOM_STEP_MINUTES] minutes. */
@Composable
internal fun CustomDurationDialog(initialMinutes: Int, onConfirm: (Int) -> Unit, onDismiss: () -> Unit) {
    var minutes by rememberSaveable {
        val stepped = initialMinutes / CUSTOM_STEP_MINUTES * CUSTOM_STEP_MINUTES
        mutableIntStateOf(stepped.coerceIn(CUSTOM_MIN_MINUTES, CUSTOM_MAX_MINUTES))
    }
    val label = durationText(minutes.minutes)
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(stringResource(R.string.focus_custom_title)) },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(text = label, style = MaterialTheme.typography.headlineSmall)
                Slider(
                    value = minutes.toFloat(),
                    onValueChange = { minutes = it.roundToInt() },
                    valueRange = CUSTOM_MIN_MINUTES.toFloat()..CUSTOM_MAX_MINUTES.toFloat(),
                    steps = (CUSTOM_MAX_MINUTES - CUSTOM_MIN_MINUTES) / CUSTOM_STEP_MINUTES - 1,
                    modifier = Modifier.semantics { stateDescription = label },
                )
            }
        },
        confirmButton = {
            TextButton(onClick = { onConfirm(minutes) }) { Text(stringResource(R.string.action_done)) }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text(stringResource(R.string.action_cancel)) }
        },
    )
}
