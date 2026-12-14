package com.jumincho.beatingyesterday.ui

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.jumincho.beatingyesterday.core.profile.ProfileRepository
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn

/** Which part of the app to show. */
sealed interface MainUiState {
    /** The profile has not been read yet. */
    data object Loading : MainUiState

    /** No profile yet: show onboarding. */
    data object NeedsOnboarding : MainUiState

    /** A profile exists: show the main navigation. */
    data object Ready : MainUiState
}

/** Decides between onboarding and the main app. Saving a profile switches to [MainUiState.Ready]. */
class MainViewModel(profileRepository: ProfileRepository) : ViewModel() {
    val uiState: StateFlow<MainUiState> = profileRepository.profile
        .map { profile -> if (profile == null) MainUiState.NeedsOnboarding else MainUiState.Ready }
        .stateIn(viewModelScope, WhileUiSubscribed, MainUiState.Loading)
}
