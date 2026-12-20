package com.dazu.hydro.stats;

public record StatsDto(
        int totalPoints,
        int alertPoints,
        int offlinePoints,
        int pendingWarnings,
        int todayWarnings,
        int todayFalseWarnings,
        int smsTotal,
        int smsDelivered,
        int callTotal,
        int callAnswered
) {
}
