package com.jumincho.beatingyesterday.ui.home

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.pluralStringResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import com.jumincho.beatingyesterday.R
import com.jumincho.beatingyesterday.core.contest.ContestResult
import com.jumincho.beatingyesterday.core.contest.Verdict

/** Today's verdict against yesterday, the rounds won and lost, and the winning streak. */
@Composable
internal fun VerdictCard(contest: ContestResult, streakDays: Int, modifier: Modifier = Modifier) {
    val colors = MaterialTheme.colorScheme
    val (container, content) = when (contest.verdict) {
        Verdict.WIN -> colors.primaryContainer to colors.onPrimaryContainer
        Verdict.LOSE -> colors.errorContainer to colors.onErrorContainer
        Verdict.DRAW -> colors.secondaryContainer to colors.onSecondaryContainer
    }
    val (icon, title) = when (contest.verdict) {
        Verdict.WIN -> R.drawable.ic_emoji_events to R.string.home_verdict_win
        Verdict.LOSE -> R.drawable.ic_trending_down to R.string.home_verdict_lose
        Verdict.DRAW -> R.drawable.ic_balance to R.string.home_verdict_draw
    }
    Card(
        modifier = modifier
            .fillMaxWidth()
            .semantics(mergeDescendants = true) {},
        colors = CardDefaults.cardColors(containerColor = container, contentColor = content),
    ) {
        Row(
            modifier = Modifier.padding(20.dp),
            horizontalArrangement = Arrangement.spacedBy(16.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(painter = painterResource(icon), contentDescription = null, modifier = Modifier.size(40.dp))
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = stringResource(title),
                    style = MaterialTheme.typography.titleLarge,
                    modifier = Modifier.semantics { heading() },
                )
                Text(
                    text = stringResource(R.string.home_rounds_summary, contest.roundsWon, contest.roundsLost),
                    style = MaterialTheme.typography.bodyMedium,
                )
            }
        }
        HorizontalDivider(color = content.copy(alpha = 0.16f))
        Row(
            modifier = Modifier.padding(horizontal = 20.dp, vertical = 12.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(painter = painterResource(R.drawable.ic_local_fire_department), contentDescription = null)
            Text(
                text = if (streakDays > 0) {
                    pluralStringResource(R.plurals.home_streak, streakDays, streakDays)
                } else {
                    stringResource(R.string.home_streak_none)
                },
                style = MaterialTheme.typography.labelLarge,
            )
        }
    }
}
