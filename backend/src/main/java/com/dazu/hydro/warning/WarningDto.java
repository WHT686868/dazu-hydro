package com.dazu.hydro.warning;

import com.fasterxml.jackson.annotation.JsonProperty;

public record WarningDto(
        String id,
        String time,
        String point,
        String pointId,
        String town,
        String type,
        String value,
        String judge,
        @JsonProperty("notify") String notifyStatus,
        String feedback,
        String status,
        boolean overdue,
        String device,
        String judgeNote,
        String createdAt
) {
}
