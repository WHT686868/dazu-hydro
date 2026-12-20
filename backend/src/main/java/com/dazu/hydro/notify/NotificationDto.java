package com.dazu.hydro.notify;

public record NotificationDto(
        long id,
        String channel,
        String phone,
        String status,
        String provider,
        String providerMsgId,
        String errorCode,
        String createdAt,
        String doneAt
) {
}
