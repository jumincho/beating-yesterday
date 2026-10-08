package com.jumincho.beatingyesterday.ui.diet

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.ListItem
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.dp
import com.jumincho.beatingyesterday.R
import com.jumincho.beatingyesterday.core.food.FoodItem
import com.jumincho.beatingyesterday.core.food.FoodSearchError
import com.jumincho.beatingyesterday.ui.components.InfoCard
import com.jumincho.beatingyesterday.ui.format.kcalText
import kotlin.math.roundToInt

/** The optional calorie lookup: a search field and its results, or why it is unavailable. */
@Composable
internal fun FoodSearchSection(
    query: String,
    search: FoodSearchUiState,
    onQueryChange: (String) -> Unit,
    onSearch: () -> Unit,
    onFoodSelected: (FoodItem) -> Unit,
) {
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(
            text = stringResource(R.string.food_search_title),
            style = MaterialTheme.typography.titleMedium,
            modifier = Modifier.semantics { heading() },
        )
        if (search == FoodSearchUiState.Unavailable) {
            InfoCard(icon = R.drawable.ic_info, text = stringResource(R.string.food_search_unavailable))
        } else {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    value = query,
                    onValueChange = onQueryChange,
                    modifier = Modifier.weight(1f),
                    label = { Text(stringResource(R.string.food_search_label)) },
                    leadingIcon = { Icon(painter = painterResource(R.drawable.ic_search), contentDescription = null) },
                    singleLine = true,
                    keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
                    keyboardActions = KeyboardActions(onSearch = { onSearch() }),
                )
                OutlinedButton(
                    onClick = onSearch,
                    enabled = query.isNotBlank() && search != FoodSearchUiState.Loading,
                    modifier = Modifier.heightIn(min = 48.dp),
                ) {
                    Text(stringResource(R.string.food_search_action))
                }
            }
            FoodSearchResults(search = search, onRetry = onSearch, onFoodSelected = onFoodSelected)
        }
    }
}

@Composable
private fun FoodSearchResults(search: FoodSearchUiState, onRetry: () -> Unit, onFoodSelected: (FoodItem) -> Unit) {
    when (search) {
        FoodSearchUiState.Unavailable -> {}

        FoodSearchUiState.Idle -> Text(
            text = stringResource(R.string.food_search_source),
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )

        FoodSearchUiState.Loading -> Box(modifier = Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
            CircularProgressIndicator()
        }

        is FoodSearchUiState.Results -> if (search.items.isEmpty()) {
            Text(
                text = stringResource(R.string.food_search_no_results, search.query),
                style = MaterialTheme.typography.bodyMedium,
            )
        } else {
            Column {
                Text(
                    text = stringResource(R.string.food_search_count, search.items.size, search.totalCount),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                search.items.forEach { food -> FoodResultRow(food = food, onClick = { onFoodSelected(food) }) }
            }
        }

        is FoodSearchUiState.Failed -> Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            InfoCard(
                icon = R.drawable.ic_error,
                text = search.error.message(),
                containerColor = MaterialTheme.colorScheme.errorContainer,
            )
            OutlinedButton(onClick = onRetry) { Text(stringResource(R.string.action_retry)) }
        }
    }
}

@Composable
private fun FoodResultRow(food: FoodItem, onClick: () -> Unit) {
    val details = listOfNotNull(
        food.servingSize?.let { stringResource(R.string.food_serving_size, it) },
        food.maker,
    ).joinToString(separator = " · ")
    ListItem(
        headlineContent = { Text(food.name) },
        supportingContent = if (details.isEmpty()) {
            null
        } else {
            { Text(details) }
        },
        trailingContent = {
            val kcal = food.kcalPerServing?.roundToInt()
            Text(
                text = if (kcal != null) kcalText(kcal) else stringResource(R.string.food_kcal_unknown),
                style = MaterialTheme.typography.bodyMedium,
            )
        },
        modifier = Modifier.clickable(onClickLabel = stringResource(R.string.food_use), onClick = onClick),
    )
}

@Composable
private fun FoodSearchError.message(): String = when (this) {
    FoodSearchError.Timeout -> stringResource(R.string.food_error_timeout)
    FoodSearchError.Network -> stringResource(R.string.food_error_network)
    is FoodSearchError.Http -> stringResource(R.string.food_error_http, code)
    is FoodSearchError.Api -> stringResource(R.string.food_error_api, code)
    FoodSearchError.InvalidResponse -> stringResource(R.string.food_error_invalid)
}
