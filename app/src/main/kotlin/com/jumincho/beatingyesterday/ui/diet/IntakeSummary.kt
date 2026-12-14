package com.jumincho.beatingyesterday.ui.diet

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Card
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.jumincho.beatingyesterday.R
import com.jumincho.beatingyesterday.ui.format.bmiText
import com.jumincho.beatingyesterday.ui.format.kcalText
import com.jumincho.beatingyesterday.ui.format.label

/** The day's calories against the daily target and what the target is based on. */
@Composable
internal fun IntakeSummary(state: DietUiState.Ready) {
    val total = state.totalKcal
    val target = state.metrics?.dailyTargetKcal
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(text = stringResource(R.string.diet_intake_label), style = MaterialTheme.typography.labelLarge)
            if (target == null) {
                Text(text = kcalText(total), style = MaterialTheme.typography.headlineSmall)
            } else {
                Text(
                    text = stringResource(R.string.diet_intake_of_target, kcalText(total), kcalText(target)),
                    style = MaterialTheme.typography.headlineSmall,
                )
                val over = total > target
                LinearProgressIndicator(
                    progress = { (total.toFloat() / target).coerceIn(0f, 1f) },
                    modifier = Modifier.fillMaxWidth(),
                    color = if (over) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.primary,
                )
                Text(
                    text = if (over) {
                        stringResource(R.string.diet_over_target, kcalText(total - target))
                    } else {
                        stringResource(R.string.diet_remaining, kcalText(target - total))
                    },
                    style = MaterialTheme.typography.bodyMedium,
                )
            }
            state.metrics?.let { metrics ->
                Text(
                    text = stringResource(
                        R.string.diet_target_basis,
                        bmiText(metrics.bmi),
                        stringResource(metrics.bmiCategory.label),
                    ),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            if (!state.hasMeals) {
                Text(
                    text = stringResource(R.string.diet_no_meals_hint),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
    }
}
