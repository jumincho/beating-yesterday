package com.jumincho.beatingyesterday.ui.components

import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.pluralStringResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.jumincho.beatingyesterday.R
import com.jumincho.beatingyesterday.core.validation.FieldError

/**
 * The message for an input that has no text field to show it in, such as a row of buttons, lined up
 * with the supporting text of the text fields around it. Shows nothing while [error] is `null`.
 */
@Composable
fun FieldErrorText(error: FieldError?, modifier: Modifier = Modifier) {
    if (error != null) {
        Text(
            text = error.message(),
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.error,
            modifier = modifier.padding(start = 16.dp),
        )
    }
}

/** Supporting-text slot content for a text field showing [error], or `null` when there is none. */
fun errorSupportingText(error: FieldError?): (@Composable () -> Unit)? = if (error == null) {
    null
} else {
    { Text(error.message()) }
}

/** The message explaining a form [FieldError]. */
@Composable
@ReadOnlyComposable
private fun FieldError.message(): String = when (this) {
    FieldError.Required -> stringResource(R.string.error_required)
    FieldError.NotANumber -> stringResource(R.string.error_not_a_number)
    is FieldError.TooLong -> pluralStringResource(R.plurals.error_too_long, maxLength, maxLength)
    is FieldError.OutOfRange -> stringResource(R.string.error_out_of_range, min, max)
}
