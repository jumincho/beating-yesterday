package com.jumincho.beatingyesterday.ui

import com.jumincho.beatingyesterday.core.profile.ActivityLevel
import com.jumincho.beatingyesterday.core.profile.Sex
import com.jumincho.beatingyesterday.core.profile.UserProfile
import com.jumincho.beatingyesterday.core.testing.FakeProfileRepository
import com.jumincho.beatingyesterday.testing.MainDispatcherExtension
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.launch
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import kotlinx.coroutines.test.runTest
import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.Test
import org.junit.jupiter.api.extension.RegisterExtension

@OptIn(ExperimentalCoroutinesApi::class)
class MainViewModelTest {

    @JvmField
    @RegisterExtension
    val mainDispatcher = MainDispatcherExtension()

    private val profile = UserProfile("Minji", Sex.FEMALE, 1998, 162.5, 54.0, ActivityLevel.LIGHT)

    private fun TestScope.createViewModel(profiles: FakeProfileRepository): MainViewModel =
        MainViewModel(profiles).also { viewModel ->
            backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { viewModel.uiState.collect {} }
        }

    @Test
    fun `asks for onboarding until a profile is saved`() = runTest {
        val profiles = FakeProfileRepository()
        val viewModel = createViewModel(profiles)
        assertEquals(MainUiState.NeedsOnboarding, viewModel.uiState.value)

        profiles.saveProfile(profile)

        assertEquals(MainUiState.Ready, viewModel.uiState.value)
    }

    @Test
    fun `opens the app straight away when a profile exists`() = runTest {
        val viewModel = createViewModel(FakeProfileRepository(profile))

        assertEquals(MainUiState.Ready, viewModel.uiState.value)
    }
}
