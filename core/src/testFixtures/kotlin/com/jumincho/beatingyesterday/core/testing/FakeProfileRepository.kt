package com.jumincho.beatingyesterday.core.testing

import com.jumincho.beatingyesterday.core.profile.ProfileRepository
import com.jumincho.beatingyesterday.core.profile.UserProfile
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow

/** In-memory [ProfileRepository]. */
class FakeProfileRepository(initial: UserProfile? = null) : ProfileRepository {
    private val state = MutableStateFlow(initial)

    override val profile: Flow<UserProfile?> = state

    /** The currently saved profile. */
    val saved: UserProfile? get() = state.value

    override suspend fun saveProfile(profile: UserProfile) {
        state.value = profile
    }
}
