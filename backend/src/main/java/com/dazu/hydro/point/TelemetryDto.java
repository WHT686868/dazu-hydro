package com.dazu.hydro.point;

public record TelemetryDto(
        String metric,
        double value,
        String ts,
        int quality
) {
}
