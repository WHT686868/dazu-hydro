package com.dazu.hydro.notify;

import com.dazu.hydro.event.EventService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;

@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    private final JdbcTemplate jdbc;
    private final SmsSender smsSender;
    private final VoiceCaller voiceCaller;
    private final EventService eventService;

    public NotificationService(JdbcTemplate jdbc,
                               SmsSender smsSender,
                               VoiceCaller voiceCaller,
                               EventService eventService) {
        this.jdbc = jdbc;
        this.smsSender = smsSender;
        this.voiceCaller = voiceCaller;
        this.eventService = eventService;
    }

    @Transactional
    public void createWarningTasks(String warningId, String phone, String content) {
        String safePhone = phone == null || phone.isBlank() ? "13800000000" : phone;
        jdbc.update("""
                insert into notification_task(warning_id, channel, phone, content, status)
                values (?, 'sms', ?, ?, 'PENDING'), (?, 'ai_call', ?, ?, 'PENDING')
                on conflict (warning_id, channel, attempt) do nothing
                """, warningId, safePhone, content, warningId, safePhone, content);
    }

    public List<NotificationDto> list(String warningId) {
        return jdbc.query("""
                select id, channel, phone, status, provider, provider_msg_id, error_code,
                       created_at, done_at
                from notification_task where warning_id = ? order by id
                """, (rs, i) -> new NotificationDto(
                rs.getLong("id"),
                rs.getString("channel"),
                maskPhone(rs.getString("phone")),
                rs.getString("status"),
                rs.getString("provider"),
                rs.getString("provider_msg_id"),
                rs.getString("error_code"),
                formatTs(rs, "created_at"),
                formatTs(rs, "done_at")
        ), warningId);
    }

    @Scheduled(fixedDelay = 3000)
    public void dispatchPending() {
        List<Map<String, Object>> tasks = jdbc.queryForList("""
                select id, warning_id, channel, phone, content
                from notification_task
                where status = 'PENDING'
                order by id
                limit 20
                """);
        for (Map<String, Object> task : tasks) {
            long id = ((Number) task.get("id")).longValue();
            String channel = String.valueOf(task.get("channel"));
            String phone = String.valueOf(task.get("phone"));
            String content = String.valueOf(task.get("content"));
            SendResult result = "sms".equals(channel)
                    ? smsSender.send(phone, content)
                    : voiceCaller.call(phone, content);
            String status = result.success()
                    ? ("sms".equals(channel) ? "DELIVERED" : "ANSWERED")
                    : "FAILED";
            jdbc.update("""
                    update notification_task
                    set status = ?, provider = ?, provider_msg_id = ?, error_code = ?, done_at = now()
                    where id = ? and status = 'PENDING'
                    """, status, "mock", result.providerMsgId(), result.errorCode(), id);
            refreshWarningNotifyStatus(String.valueOf(task.get("warning_id")));
            eventService.publish("notification.updated", Map.of(
                    "taskId", id,
                    "warningId", String.valueOf(task.get("warning_id")),
                    "channel", channel,
                    "status", status
            ));
            log.info("[通知回写] taskId={}, channel={}, status={}", id, channel, status);
        }
    }

    private void refreshWarningNotifyStatus(String warningId) {
        List<Map<String, Object>> tasks = jdbc.queryForList("""
                select channel, status from notification_task
                where warning_id = ? and attempt = 1
                """, warningId);
        if (tasks.isEmpty() || tasks.stream().anyMatch(t -> "PENDING".equals(String.valueOf(t.get("status"))))) {
            return;
        }
        String sms = statusText(tasks, "sms");
        String voice = statusText(tasks, "ai_call");
        jdbc.update("""
                update hydro_warning set notify_status = ?, updated_at = now() where id = ?
                """, "短信" + sms + " · AI" + voice, warningId);
    }

    private static String statusText(List<Map<String, Object>> tasks, String channel) {
        return tasks.stream()
                .filter(t -> channel.equals(String.valueOf(t.get("channel"))))
                .map(t -> switch (String.valueOf(t.get("status"))) {
                    case "DELIVERED" -> "已送达";
                    case "ANSWERED" -> "已接通";
                    case "FAILED" -> "失败";
                    default -> "处理中";
                })
                .findFirst()
                .orElse("—");
    }

    public void callback(String channel, String providerMsgId, String status) {
        List<String> warningIds = jdbc.queryForList("""
                select warning_id from notification_task
                where provider_msg_id = ? and channel = ?
                """, String.class, providerMsgId, channel);
        int updated = jdbc.update("""
                update notification_task
                set status = ?, done_at = now()
                where provider_msg_id = ? and channel = ?
                """, status, providerMsgId, channel);
        if (updated > 0) {
            if (!warningIds.isEmpty()) {
                refreshWarningNotifyStatus(warningIds.get(0));
            }
            eventService.publish("notification.callback", Map.of(
                    "channel", channel,
                    "providerMsgId", providerMsgId,
                    "status", status
            ));
        }
    }

    public int retryFailed(String warningId) {
        return jdbc.update("""
                update notification_task
                set status = 'PENDING', error_code = null, done_at = null
                where warning_id = ? and status = 'FAILED'
                """, warningId);
    }

    private static String maskPhone(String phone) {
        if (phone == null || phone.length() < 7) {
            return phone;
        }
        return phone.substring(0, 3) + "****" + phone.substring(phone.length() - 4);
    }

    private static String formatTs(java.sql.ResultSet rs, String column) throws java.sql.SQLException {
        OffsetDateTime value = rs.getObject(column, OffsetDateTime.class);
        return value == null ? null : value.toString();
    }
}
