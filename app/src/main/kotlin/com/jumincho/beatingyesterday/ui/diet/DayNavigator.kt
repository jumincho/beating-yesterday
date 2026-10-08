package com.jumincho.beatingyesterday.ui.diet

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import com.jumincho.beatingyesterday.R
import com.jumincho.beatingyesterday.ui.format.dateText
import java.time.LocalDate

/** Steps between days, never past today; tapping the date jumps back to today. */
@Composable
internal fun DayNavigator(
    date: LocalDate,
    daysAgo: Int,
    onPreviousDay: () -> Unit,
    onNextDay: () -> Unit,
    onToday: () -> Unit,
) {
    val isToday = daysAgo == 0
    Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
        IconButton(onClick = onPreviousDay) {
            Icon(
                painter = painterResource(R.drawable.ic_chevron_left),
                contentDescription = stringResource(R.string.diet_previous_day),
            )
        }
        Column(
            modifier = Modifier
                .weight(1f)
                .clickable(
                    enabled = !isToday,
                    onClickLabel = stringResource(R.string.diet_show_today),
                    onClick = onToday,
                ),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Text(
                text = when (daysAgo) {
                    0 -> stringResource(R.string.today)
                    1 -> stringResource(R.string.yesterday)
                    else -> dateText(date, skeleton = "EEEE")
                },
                style = MaterialTheme.typography.titleMedium,
                textAlign = TextAlign.Center,
            )
            Text(
                text = dateText(date, skeleton = "yMMMd"),
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
        IconButton(onClick = onNextDay, enabled = !isToday) {
            Icon(
                painter = painterResource(R.drawable.ic_chevron_right),
                contentDescription = stringResource(R.string.diet_next_day),
            )
        }
    }
}
