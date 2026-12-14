package com.jumincho.beatingyesterday.ui.focus

import androidx.annotation.DrawableRes
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.jumincho.beatingyesterday.R

/** The buttons that start, pause, resume and stop the timer, depending on its [status]. */
@Composable
internal fun TimerControls(
    status: TimerStatus,
    onStart: () -> Unit,
    onPause: () -> Unit,
    onResume: () -> Unit,
    onStop: () -> Unit,
) {
    val buttonModifier = Modifier.heightIn(min = 56.dp)
    Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        when (status) {
            TimerStatus.IDLE -> Button(onClick = onStart, modifier = buttonModifier) {
                ButtonIcon(R.drawable.ic_play_arrow)
                Text(stringResource(R.string.focus_start))
            }

            TimerStatus.RUNNING -> {
                FilledTonalButton(onClick = onPause, modifier = buttonModifier) {
                    ButtonIcon(R.drawable.ic_pause)
                    Text(stringResource(R.string.focus_pause))
                }
                OutlinedButton(onClick = onStop, modifier = buttonModifier) {
                    ButtonIcon(R.drawable.ic_stop)
                    Text(stringResource(R.string.focus_stop))
                }
            }

            TimerStatus.PAUSED -> {
                Button(onClick = onResume, modifier = buttonModifier) {
                    ButtonIcon(R.drawable.ic_play_arrow)
                    Text(stringResource(R.string.focus_resume))
                }
                OutlinedButton(onClick = onStop, modifier = buttonModifier) {
                    ButtonIcon(R.drawable.ic_stop)
                    Text(stringResource(R.string.focus_stop))
                }
            }
        }
    }
}

@Composable
private fun ButtonIcon(@DrawableRes icon: Int) {
    Icon(painter = painterResource(icon), contentDescription = null, modifier = Modifier.size(ButtonDefaults.IconSize))
    Spacer(modifier = Modifier.width(ButtonDefaults.IconSpacing))
}
