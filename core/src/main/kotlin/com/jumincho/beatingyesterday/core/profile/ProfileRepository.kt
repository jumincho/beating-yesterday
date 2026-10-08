package com.jumincho.beatingyesterday.core.profile

import kotlinx.coroutines.flow.Flow

/** Stores the single user profile. */
interface ProfileRepository {
    /** The saved profile, or `null` until onboarding has been completed. */
    val profile: Flow<UserProfile?>

    /** Saves [profile], replacing any previous one. */
    suspend fun saveProfile(profile: UserProfile)
}
