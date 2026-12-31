package com.tracksphere.companion.ui

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

/**
 * TrackSphere Android Companion — Privacy & Consent Dashboard (Jetpack Compose scaffold).
 *
 * Product boundaries enforced in code:
 * - Always visible foreground notification when location sharing is active.
 * - Never hides the app icon or disables Play Protect.
 * - Pause, revoke, unpair, export, and delete controls are always accessible with zero paywall.
 * - Remote assistance / screenshots require fresh per-session local approval.
 */
@Composable
fun PrivacyDashboardScreen(
    deviceName: String,
    sharingRecipients: List<String>,
    sharingActive: Boolean,
    lastSyncLabel: String,
    onPauseToggle: () -> Unit,
    onRevokeAll: () -> Unit,
    onTriggerSos: () -> Unit,
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        Text("TrackSphere Privacy Dashboard", style = MaterialTheme.typography.headlineSmall)
        Text("Device: $deviceName · Last sync: $lastSyncLabel", style = MaterialTheme.typography.bodyMedium)

        Card(modifier = Modifier.fillMaxWidth()) {
            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    if (sharingActive) "Location sharing is ACTIVE (visible notification shown)"
                    else "Location sharing is PAUSED (no telemetry uploaded)",
                    style = MaterialTheme.typography.titleMedium,
                )
                Text("Recipients: ${sharingRecipients.joinToString(", ")}")
                Text("Remote screen share: Requires fresh local approval per session.")
            }
        }

        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Button(onClick = onPauseToggle, modifier = Modifier.weight(1f)) {
                Text(if (sharingActive) "Pause Sharing" else "Resume Sharing")
            }
            OutlinedButton(onClick = onRevokeAll, modifier = Modifier.weight(1f)) {
                Text("Revoke All")
            }
        }

        Button(
            onClick = onTriggerSos,
            colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.error),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Text("Send SOS Alert (Does not guarantee emergency dispatch)")
        }
    }
}
