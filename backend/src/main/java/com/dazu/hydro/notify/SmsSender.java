package com.dazu.hydro.notify;

public interface SmsSender {
    SendResult send(String phone, String content);
}
