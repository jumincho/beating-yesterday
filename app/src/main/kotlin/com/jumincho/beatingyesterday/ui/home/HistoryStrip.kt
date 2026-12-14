package com.jumincho.beatingyesterday.ui.home

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.unit.dp
import com.jumincho.beatingyesterday.R
import com.jumincho.beatingyesterday.core.contest.DayResult
import com.jumincho.beatingyesterday.core.contest.Verdict
import com.jumincho.beatingyesterday.ui.format.currentLocale
import com.jumincho.beatingyesterday.ui.format.dateText
import com.jumincho.beatingyesterday.ui.format.label
import com.jumincho.beatingyesterday.ui.format.shortLabel
import java.time.LocalDate
import java.time.format.TextStyle

/** One marker per recent day with its verdict, oldest first. [today] is outlined. */
@Composable
internal fun HistoryStrip(days: List<DayResult>, today: LocalDate, modifier: Modifier = Modifier) {
    val locale = currentLocale()
    val colors = MaterialTheme.colorScheme
    Row(modifier = modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
        days.forEach { day ->
            val (container, content) = when (day.verdict) {
                Verdict.WIN -> colors.primary to colors.onPrimary
                Verdict.LOSE -> colors.error to colors.onError
                Verdict.DRAW -> colors.surfaceVariant to colors.onSurfaceVariant
            }
            val description = stringResource(
                R.string.home_history_day,
                dateText(day.date, skeleton = "EEEEMMMd"),
                stringResource(day.verdict.label),
            )
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(4.dp),
                modifier = Modifier.clearAndSetSemantics { contentDescription = description },
            ) {
                Text(
                    text = if (day.date == today) {
                        stringResource(R.string.today_short)
                    } else {
                        day.date.dayOfWeek.getDisplayName(TextStyle.SHORT, locale)
                    },
                    style = MaterialTheme.typography.labelMedium,
                    color = colors.onSurfaceVariant,
                )
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .size(36.dp)
                        .background(container, CircleShape)
                        .then(
                            if (day.date == today) Modifier.border(2.dp, colors.outline, CircleShape) else Modifier,
                        ),
                ) {
                    Text(
                        text = stringResource(day.verdict.shortLabel),
                        style = MaterialTheme.typography.labelLarge,
                        color = content,
                    )
                }
            }
        }
    }
}
