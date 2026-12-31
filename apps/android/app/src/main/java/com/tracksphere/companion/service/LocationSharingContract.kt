package com.tracksphere.companion.service

/**
 * Foreground location service contract (Android 10–15+).
 * Requires ACCESS_FINE_LOCATION/ACCESS_COARSE_LOCATION + FOREGROUND_SERVICE_LOCATION
 * and must display a persistent non-dismissable notification while active.
 * Immediately stops collecting & clears queued unsent fixes when paused or revoked.
 */
object LocationSharingContract {
    const val NOTIFICATION_CHANNEL_ID = "tracksphere_active_sharing"
    const val NOTIFICATION_ID = 4201
    const val REQUIRE_VISIBLE_INDICATOR = true
    const val ALLOW_HIDDEN_MODE = false
}
