package com.jumincho.beatingyesterday.ui.home

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Card
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.pluralStringResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import com.jumincho.beatingyesterday.R
import com.jumincho.beatingyesterday.core.contest.ContestResult
import com.jumincho.beatingyesterday.core.contest.DailyRecord
import com.jumincho.beatingyesterday.core.contest.Round
import com.jumincho.beatingyesterday.core.contest.RoundOutcome
import com.jumincho.beatingyesterday.core.contest.RoundResult
import com.jumincho.beatingyesterday.ui.format.durationText
import com.jumincho.beatingyesterday.ui.format.icon
import com.jumincho.beatingyesterday.ui.format.kcalText
import com.jumincho.beatingyesterday.ui.format.label

/** One round of today's [contest]: its outcome and the values of both days. */
@Composable
internal fun RoundCard(result: RoundResult, contest: ContestResult, modifier: Modifier = Modifier) {
    Card(
        modifier = modifier
            .fillMaxWidth()
            .semantics(mergeDescendants = true) {},
    ) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(
                    painter = painterResource(result.round.icon),
                    contentDescription = null,
                    tint = MaterialTheme.colorScheme.primary,
                )
                Text(
                    text = stringResource(result.round.label),
                    style = MaterialTheme.typography.titleMedium,
                    modifier = Modifier
                        .padding(start = 12.dp)
                        .weight(1f),
                )
                OutcomeBadge(result.outcome)
            }
            RoundValue(label = stringResource(R.string.today), value = roundValue(result.round, contest.today, contest))
            RoundValue(
                label = stringResource(R.string.yesterday),
                value = roundValue(result.round, contest.yesterday, contest),
            )
        }
    }
}

@Composable
private fun RoundValue(label: String, value: String) {
    Row(modifier = Modifier.fillMaxWidth()) {
        Text(
            text = label,
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.weight(1f),
        )
        Text(text = value, style = MaterialTheme.typography.bodyMedium)
    }
}

@Composable
private fun roundValue(round: Round, record: DailyRecord, contest: ContestResult): String = when (round) {
    Round.DIET -> dietValue(record.intakeKcal, contest.dailyTargetKcal)
    Round.FOCUS -> durationText(record.focusTime)
    Round.TASKS -> pluralStringResource(R.plurals.home_tasks_done, record.tasksCompleted, record.tasksCompleted)
}

@Composable
private fun dietValue(intakeKcal: Int?, dailyTargetKcal: Int?): String {
    if (intakeKcal == null) return stringResource(R.string.home_diet_no_meals)
    if (dailyTargetKcal == null) return kcalText(intakeKcal)
    val difference = intakeKcal - dailyTargetKcal
    return when {
        difference == 0 -> stringResource(R.string.home_diet_on_target, kcalText(intakeKcal))
        difference < 0 -> stringResource(R.string.home_diet_under, kcalText(intakeKcal), kcalText(-difference))
        else -> stringResource(R.string.home_diet_over, kcalText(intakeKcal), kcalText(difference))
    }
}

@Composable
private fun OutcomeBadge(outcome: RoundOutcome) {
    val colors = MaterialTheme.colorScheme
    val (container, content) = when (outcome) {
        RoundOutcome.WON -> colors.primary to colors.onPrimary
        RoundOutcome.LOST -> colors.error to colors.onError
        RoundOutcome.TIED -> colors.secondaryContainer to colors.onSecondaryContainer
        RoundOutcome.NO_DATA -> colors.surfaceVariant to colors.onSurfaceVariant
    }
    Surface(color = container, contentColor = content, shape = CircleShape) {
        Text(
            text = stringResource(outcome.label),
            style = MaterialTheme.typography.labelLarge,
            modifier = Modifier.padding(horizontal = 12.dp, vertical = 4.dp),
        )
    }
}
