package com.dazu.hydro.notify;

public interface VoiceCaller {
    SendResult call(String phone, String content);
}
