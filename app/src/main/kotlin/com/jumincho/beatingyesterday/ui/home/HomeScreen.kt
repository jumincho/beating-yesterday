package com.jumincho.beatingyesterday.ui.home

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedCard
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.tooling.preview.PreviewLightDark
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import com.jumincho.beatingyesterday.R
import com.jumincho.beatingyesterday.core.contest.DailyTotals
import com.jumincho.beatingyesterday.core.contest.Scoreboard
import com.jumincho.beatingyesterday.ui.AppViewModelProvider
import com.jumincho.beatingyesterday.ui.components.InfoCard
import com.jumincho.beatingyesterday.ui.components.LoadingState
import com.jumincho.beatingyesterday.ui.components.SectionHeader
import com.jumincho.beatingyesterday.ui.format.dateText
import com.jumincho.beatingyesterday.ui.theme.BeatingYesterdayTheme
import java.time.LocalDate
import kotlin.time.Duration.Companion.minutes

/** Home: today's contest against yesterday, the streak and the last seven days. */
@Composable
fun HomeScreen(
    onOpenProfile: () -> Unit,
    viewModel: HomeViewModel = viewModel(factory = AppViewModelProvider.Factory),
) {
    val uiState by viewModel.uiState.collectAsStateWithLifecycle()
    HomeScreen(uiState = uiState, onOpenProfile = onOpenProfile)
}

/** Stateless Home screen. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HomeScreen(uiState: HomeUiState, onOpenProfile: () -> Unit, modifier: Modifier = Modifier) {
    Scaffold(
        modifier = modifier,
        topBar = {
            TopAppBar(
                title = { Text(stringResource(R.string.app_name)) },
                actions = {
                    IconButton(onClick = onOpenProfile) {
                        Icon(
                            painter = painterResource(R.drawable.ic_account_circle),
                            contentDescription = stringResource(R.string.home_open_profile),
                        )
                    }
                },
            )
        },
    ) { innerPadding ->
        when (uiState) {
            HomeUiState.Loading -> LoadingState(Modifier.padding(innerPadding))

            is HomeUiState.Ready -> HomeContent(
                state = uiState,
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding),
            )
        }
    }
}

@Composable
private fun HomeContent(state: HomeUiState.Ready, modifier: Modifier = Modifier) {
    val contest = state.scoreboard.today
    LazyColumn(
        modifier = modifier,
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Column {
                Text(
                    text = stringResource(R.string.home_greeting, state.userName),
                    style = MaterialTheme.typography.headlineSmall,
                )
                Text(
                    text = dateText(state.today),
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
        item { VerdictCard(contest = contest, streakDays = state.scoreboard.streakDays) }
        if (!contest.yesterday.hasActivity) {
            item { InfoCard(icon = R.drawable.ic_info, text = stringResource(R.string.home_first_day_hint)) }
        }
        item { SectionHeader(title = stringResource(R.string.home_rounds_title)) }
        items(contest.rounds, key = { it.round }) { result -> RoundCard(result = result, contest = contest) }
        item { SectionHeader(title = stringResource(R.string.home_history_title)) }
        item { HistoryStrip(days = state.scoreboard.recentDays, today = state.today) }
        item { RulesCard() }
    }
}

@Composable
private fun RulesCard(modifier: Modifier = Modifier) {
    OutlinedCard(modifier = modifier.fillMaxWidth()) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Text(
                text = stringResource(R.string.home_rules_title),
                style = MaterialTheme.typography.titleSmall,
                modifier = Modifier.semantics { heading() },
            )
            Text(text = stringResource(R.string.home_rules_diet), style = MaterialTheme.typography.bodySmall)
            Text(text = stringResource(R.string.home_rules_focus), style = MaterialTheme.typography.bodySmall)
            Text(text = stringResource(R.string.home_rules_tasks), style = MaterialTheme.typography.bodySmall)
            Text(text = stringResource(R.string.home_rules_verdict), style = MaterialTheme.typography.bodySmall)
        }
    }
}

@PreviewLightDark
@Composable
private fun HomeScreenPreview() {
    val today = LocalDate.of(2026, 9, 23)
    val totals = DailyTotals(
        intakeKcal = mapOf(today to 1_950, today.minusDays(1) to 2_450),
        focusTime = mapOf(today to 95.minutes, today.minusDays(1) to 60.minutes, today.minusDays(2) to 30.minutes),
        tasksCompleted = mapOf(today to 3, today.minusDays(1) to 4, today.minusDays(3) to 1),
    )
    BeatingYesterdayTheme(dynamicColor = false) {
        HomeScreen(
            uiState = HomeUiState.Ready(
                userName = "Minji",
                today = today,
                scoreboard = Scoreboard.calculate(today, totals, dailyTargetKcal = 2_100),
            ),
            onOpenProfile = {},
        )
    }
}
