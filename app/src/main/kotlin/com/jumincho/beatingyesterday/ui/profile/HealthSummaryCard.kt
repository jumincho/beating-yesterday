package com.jumincho.beatingyesterday.ui.profile

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Card
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.jumincho.beatingyesterday.R
import com.jumincho.beatingyesterday.core.health.HealthMetrics
import com.jumincho.beatingyesterday.ui.format.bmiText
import com.jumincho.beatingyesterday.ui.format.kcalText
import com.jumincho.beatingyesterday.ui.format.label

/** BMI, energy expenditure and the resulting daily target, with a disclaimer. */
@Composable
fun HealthSummaryCard(metrics: HealthMetrics, modifier: Modifier = Modifier) {
    Card(modifier = modifier.fillMaxWidth()) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(
                text = stringResource(R.string.health_title),
                style = MaterialTheme.typography.titleMedium,
                modifier = Modifier.semantics { heading() },
            )
            MetricRow(
                label = stringResource(R.string.health_bmi),
                value = stringResource(
                    R.string.health_bmi_value,
                    bmiText(metrics.bmi),
                    stringResource(metrics.bmiCategory.label),
                ),
            )
            MetricRow(label = stringResource(R.string.health_bmr), value = kcalText(metrics.basalMetabolicRateKcal))
            MetricRow(
                label = stringResource(R.string.health_tdee),
                value = kcalText(metrics.totalDailyEnergyExpenditureKcal),
            )
            MetricRow(
                label = stringResource(R.string.health_target),
                value = kcalText(metrics.dailyTargetKcal),
                emphasized = true,
            )
            Text(
                text = stringResource(R.string.health_disclaimer),
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
    }
}

@Composable
private fun MetricRow(label: String, value: String, emphasized: Boolean = false) {
    Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
        Text(text = label, style = MaterialTheme.typography.bodyMedium, modifier = Modifier.weight(1f))
        Text(
            text = value,
            style = if (emphasized) MaterialTheme.typography.titleMedium else MaterialTheme.typography.bodyMedium,
            fontWeight = if (emphasized) FontWeight.SemiBold else null,
        )
    }
}
