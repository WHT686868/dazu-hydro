package com.dazu.hydro.notify;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
@ConditionalOnProperty(name = "app.notify.provider", havingValue = "mock", matchIfMissing = true)
public class MockSmsSender implements SmsSender {

    private static final Logger log = LoggerFactory.getLogger(MockSmsSender.class);

    @Override
    public SendResult send(String phone, String content) {
        String messageId = "SMS-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
        log.info("[Mock短信] phone={}, messageId={}, content={}", phone, messageId, content);
        return SendResult.ok(messageId);
    }
}
