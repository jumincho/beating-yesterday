package com.jumincho.beatingyesterday.ui.diet

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.consumeWindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SegmentedButton
import androidx.compose.material3.SegmentedButtonDefaults
import androidx.compose.material3.SingleChoiceSegmentedButtonRow
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.tooling.preview.PreviewLightDark
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.jumincho.beatingyesterday.R
import com.jumincho.beatingyesterday.core.food.FoodItem
import com.jumincho.beatingyesterday.core.meal.MealType
import com.jumincho.beatingyesterday.core.validation.FieldError
import com.jumincho.beatingyesterday.ui.components.LoadingState
import com.jumincho.beatingyesterday.ui.components.errorSupportingText
import com.jumincho.beatingyesterday.ui.format.label
import com.jumincho.beatingyesterday.ui.theme.BeatingYesterdayTheme

/** Adds or edits a meal. Closes itself once the meal is saved. */
@Composable
fun MealEditorScreen(viewModel: MealEditorViewModel, onClose: () -> Unit) {
    val uiState by viewModel.uiState.collectAsStateWithLifecycle()
    LaunchedEffect(uiState.isSaved) {
        if (uiState.isSaved) onClose()
    }
    MealEditorScreen(
        uiState = uiState,
        onClose = onClose,
        onTypeChange = viewModel::onTypeChange,
        onNameChange = viewModel::onNameChange,
        onKcalChange = viewModel::onKcalChange,
        onQueryChange = viewModel::onQueryChange,
        onSearch = viewModel::search,
        onFoodSelected = viewModel::onFoodSelected,
        onSave = viewModel::save,
    )
}

/** Stateless meal editor. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MealEditorScreen(
    uiState: MealEditorUiState,
    onClose: () -> Unit,
    onTypeChange: (MealType) -> Unit,
    onNameChange: (String) -> Unit,
    onKcalChange: (String) -> Unit,
    onQueryChange: (String) -> Unit,
    onSearch: () -> Unit,
    onFoodSelected: (FoodItem) -> Unit,
    onSave: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val canSave = !uiState.isLoading && !uiState.isSaving
    Scaffold(
        modifier = modifier,
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        stringResource(
                            if (uiState.isEditing) R.string.meal_editor_edit_title else R.string.meal_editor_add_title,
                        ),
                    )
                },
                navigationIcon = {
                    IconButton(onClick = onClose) {
                        Icon(
                            painter = painterResource(R.drawable.ic_close),
                            contentDescription = stringResource(R.string.action_close),
                        )
                    }
                },
                actions = {
                    TextButton(onClick = onSave, enabled = canSave) { Text(stringResource(R.string.action_save)) }
                },
            )
        },
    ) { innerPadding ->
        if (uiState.isLoading) {
            LoadingState(Modifier.padding(innerPadding))
        } else {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
                    .consumeWindowInsets(innerPadding)
                    .imePadding()
                    .verticalScroll(rememberScrollState())
                    .padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp),
            ) {
                MealTypePicker(selected = uiState.type, onSelect = onTypeChange)
                OutlinedTextField(
                    value = uiState.name,
                    onValueChange = onNameChange,
                    modifier = Modifier.fillMaxWidth(),
                    label = { Text(stringResource(R.string.meal_editor_name)) },
                    singleLine = true,
                    isError = uiState.nameError != null,
                    supportingText = errorSupportingText(uiState.nameError),
                    keyboardOptions = KeyboardOptions(
                        capitalization = KeyboardCapitalization.Sentences,
                        imeAction = ImeAction.Next,
                    ),
                )
                OutlinedTextField(
                    value = uiState.kcal,
                    onValueChange = onKcalChange,
                    modifier = Modifier.fillMaxWidth(),
                    label = { Text(stringResource(R.string.meal_editor_kcal)) },
                    suffix = { Text(stringResource(R.string.unit_kcal)) },
                    singleLine = true,
                    isError = uiState.kcalError != null,
                    supportingText = errorSupportingText(uiState.kcalError),
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal, imeAction = ImeAction.Done),
                    keyboardActions = KeyboardActions(onDone = { onSave() }),
                )
                Button(
                    onClick = onSave,
                    enabled = canSave,
                    modifier = Modifier
                        .fillMaxWidth()
                        .heightIn(min = 48.dp),
                ) {
                    Text(stringResource(R.string.action_save))
                }
                HorizontalDivider()
                FoodSearchSection(
                    query = uiState.query,
                    search = uiState.search,
                    onQueryChange = onQueryChange,
                    onSearch = onSearch,
                    onFoodSelected = onFoodSelected,
                )
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun MealTypePicker(selected: MealType, onSelect: (MealType) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text(text = stringResource(R.string.meal_editor_type), style = MaterialTheme.typography.labelLarge)
        SingleChoiceSegmentedButtonRow(modifier = Modifier.fillMaxWidth()) {
            MealType.entries.forEachIndexed { index, type ->
                SegmentedButton(
                    selected = type == selected,
                    onClick = { onSelect(type) },
                    shape = SegmentedButtonDefaults.itemShape(index = index, count = MealType.entries.size),
                    icon = {},
                    label = { Text(text = stringResource(type.label), maxLines = 1, overflow = TextOverflow.Ellipsis) },
                )
            }
        }
    }
}

@PreviewLightDark
@Composable
private fun MealEditorScreenPreview() {
    BeatingYesterdayTheme(dynamicColor = false) {
        MealEditorScreen(
            uiState = MealEditorUiState(
                type = MealType.LUNCH,
                name = "Kimchi stew",
                kcal = "",
                kcalError = FieldError.Required,
                query = "Kimchi",
                search = FoodSearchUiState.Results(
                    query = "Kimchi",
                    items = listOf(
                        FoodItem("Kimchi stew", 412.5, "300", "Example Foods"),
                        FoodItem("Kimchi fried rice", null, null, null),
                    ),
                    totalCount = 2,
                ),
            ),
            onClose = {},
            onTypeChange = {},
            onNameChange = {},
            onKcalChange = {},
            onQueryChange = {},
            onSearch = {},
            onFoodSelected = {},
            onSave = {},
        )
    }
}
