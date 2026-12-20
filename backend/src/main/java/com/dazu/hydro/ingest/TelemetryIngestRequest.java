package com.dazu.hydro.ingest;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public record TelemetryIngestRequest(
        @NotBlank(message = "msgId 不能为空") String msgId,
        @NotBlank(message = "pointCode 不能为空") String pointCode,
        String deviceCode,
        @NotEmpty(message = "metrics 不能为空") @Valid List<Metric> metrics
) {
    public record Metric(
            @NotBlank(message = "metric 不能为空") String metric,
            double value,
            String unit,
            String ts
    ) {
    }
}
