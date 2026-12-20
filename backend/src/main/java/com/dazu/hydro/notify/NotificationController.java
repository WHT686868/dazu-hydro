package com.dazu.hydro.notify;

import com.dazu.hydro.common.ApiResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping("/warnings/{warningId}/notifications")
    public ApiResponse<List<NotificationDto>> list(@PathVariable String warningId) {
        return ApiResponse.ok(notificationService.list(warningId));
    }

    @PostMapping("/warnings/{warningId}/notifications/retry")
    public ApiResponse<Integer> retry(@PathVariable String warningId) {
        return ApiResponse.ok(notificationService.retryFailed(warningId));
    }

    public record SmsCallback(String providerMsgId, String status) {
    }

    public record VoiceCallback(String providerMsgId, String status, Integer duration) {
    }

    @PostMapping("/callbacks/sms")
    public ApiResponse<Void> smsCallback(@RequestBody SmsCallback callback) {
        notificationService.callback("sms", callback.providerMsgId(), callback.status());
        return ApiResponse.ok();
    }

    @PostMapping("/callbacks/voice")
    public ApiResponse<Void> voiceCallback(@RequestBody VoiceCallback callback) {
        notificationService.callback("ai_call", callback.providerMsgId(), callback.status());
        return ApiResponse.ok();
    }
}
