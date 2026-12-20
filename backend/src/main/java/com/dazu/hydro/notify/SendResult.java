package com.dazu.hydro.notify;

public record SendResult(
        boolean success,
        String providerMsgId,
        String errorCode
) {
    public static SendResult ok(String providerMsgId) {
        return new SendResult(true, providerMsgId, null);
    }

    public static SendResult fail(String errorCode) {
        return new SendResult(false, null, errorCode);
    }
}
