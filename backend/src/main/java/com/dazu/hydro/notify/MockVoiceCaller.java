package com.dazu.hydro.notify;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
@ConditionalOnProperty(name = "app.notify.provider", havingValue = "mock", matchIfMissing = true)
public class MockVoiceCaller implements VoiceCaller {

    private static final Logger log = LoggerFactory.getLogger(MockVoiceCaller.class);

    @Override
    public SendResult call(String phone, String content) {
        String callId = "CALL-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
        log.info("[Mock AI呼叫] phone={}, callId={}, content={}", phone, callId, content);
        return SendResult.ok(callId);
    }
}
