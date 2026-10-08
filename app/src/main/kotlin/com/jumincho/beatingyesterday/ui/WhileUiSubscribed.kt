package com.jumincho.beatingyesterday.ui

import kotlinx.coroutines.flow.SharingStarted

/**
 * How the ViewModels share their UI state: upstream flows keep running for a few seconds after the
 * last subscriber leaves, so a configuration change does not restart them.
 */
internal val WhileUiSubscribed: SharingStarted = SharingStarted.WhileSubscribed(stopTimeoutMillis = 5_000)
