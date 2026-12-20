package com.dazu.hydro.warning;

import com.dazu.hydro.common.ApiException;
import com.dazu.hydro.event.EventService;
import com.dazu.hydro.notify.NotificationService;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class WarningService {

    private static final DateTimeFormatter ID_TIME = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");

    private final JdbcTemplate jdbc;
    private final NotificationService notificationService;
    private final EventService eventService;

    public WarningService(JdbcTemplate jdbc,
                          NotificationService notificationService,
                          EventService eventService) {
        this.jdbc = jdbc;
        this.notificationService = notificationService;
        this.eventService = eventService;
    }

    public List<WarningDto> list(String status, int limit) {
        int safeLimit = Math.max(1, Math.min(limit, 500));
        String sql = """
                select id, to_char(created_at, 'YYYY-MM-DD HH24:MI') as time_text,
                       point_name, point_id, town, type, value_text,
                       coalesce(judge_result, '—') as judge_result,
                       notify_status, feedback_status, status, device, judge_note,
                       case when status = 'pending' and created_at < now() - interval '5 minutes'
                            then true else false end as overdue,
                       created_at
                from hydro_warning
                """;
        if (status == null || status.isBlank() || "all".equals(status)) {
            sql += " order by created_at desc limit ?";
            return jdbc.query(sql, this::mapWarning, safeLimit);
        }
        sql += " where status = ? order by created_at desc limit ?";
        return jdbc.query(sql, this::mapWarning, status, safeLimit);
    }

    public WarningDto get(String id) {
        List<WarningDto> rows = jdbc.query("""
                select id, to_char(created_at, 'YYYY-MM-DD HH24:MI') as time_text,
                       point_name, point_id, town, type, value_text,
                       coalesce(judge_result, '—') as judge_result,
                       notify_status, feedback_status, status, device, judge_note,
                       case when status = 'pending' and created_at < now() - interval '5 minutes'
                            then true else false end as overdue,
                       created_at
                from hydro_warning where id = ?
                """, this::mapWarning, id);
        if (rows.isEmpty()) {
            throw ApiException.notFound("预警不存在：" + id);
        }
        return rows.get(0);
    }

    @Transactional
    public WarningDto judge(String id, JudgeRequest request, String operator) {
        List<Map<String, Object>> rows = jdbc.queryForList("""
                select status, point_id, point_name, town, type, value_text
                from hydro_warning where id = ? for update
                """, id);
        if (rows.isEmpty()) {
            throw ApiException.notFound("预警不存在：" + id);
        }
        Map<String, Object> warning = rows.get(0);
        if (!"pending".equals(String.valueOf(warning.get("status")))) {
            throw ApiException.conflict("该预警已完成研判，不能重复提交");
        }

        boolean real = "real".equals(request.result());
        String note = request.note() == null ? null : request.note().trim();
        if (real && (note == null || note.length() < 5)) {
            throw ApiException.badRequest("预警真实时请填写至少 5 个字的研判意见");
        }

        String newStatus = real ? "waiting" : "false";
        String judgeResult = real ? "真实" : "误报";
        String notifyStatus = real ? "发送中" : "未发送";

        jdbc.update("""
                update hydro_warning
                set status = ?, judge_result = ?, judge_note = ?, judge_user = ?,
                    judged_at = now(), notify_status = ?, updated_at = now()
                where id = ?
                """, newStatus, judgeResult, real ? note : null, operator, notifyStatus, id);

        jdbc.update("""
                insert into warning_log(warning_id, action, detail, operator)
                values (?, 'judge', ?, ?)
                """, id, "研判结论：" + judgeResult + (real && note != null ? "；意见：" + note : ""), operator);

        if (real) {
            String phone = findPhone(String.valueOf(warning.get("point_id")));
            String content = "【大足区水利局】" + warning.get("point_name") + warning.get("type")
                    + "预警：当前" + warning.get("value_text") + "，请立即赴现场核查并反馈。";
            notificationService.createWarningTasks(id, phone, content);
        }

        WarningDto updated = get(id);
        eventService.publish("warning.updated", updated);
        return updated;
    }

    @Transactional
    public WarningDto simulate(String operator) {
        List<Map<String, Object>> points = jdbc.queryForList("""
                select id, name, town, phone from hydro_point
                where status <> 'alert'
                order by random() limit 1
                """);
        if (points.isEmpty()) {
            points = jdbc.queryForList("select id, name, town, phone from hydro_point order by random() limit 1");
        }
        if (points.isEmpty()) {
            throw ApiException.badRequest("暂无点位数据，无法模拟预警");
        }
        Map<String, Object> point = points.get(0);
        String pointId = String.valueOf(point.get("id"));
        String pointName = String.valueOf(point.get("name"));
        String town = String.valueOf(point.get("town"));
        double rain = Math.round((58 + ThreadLocalRandom.current().nextDouble() * 16) * 10) / 10.0;

        jdbc.update("""
                update hydro_point
                set status = 'alert', rain = ?, rain1h = ?, updated_at = now()
                where id = ?
                """, rain, Math.max(30, rain - 12), pointId);

        String id = "YJ" + java.time.LocalDateTime.now().format(ID_TIME)
                + String.format("%03d", ThreadLocalRandom.current().nextInt(1000));
        String value = String.format("%.1f mm/h（阈值 50.0 mm/h）", rain);

        jdbc.update("""
                insert into hydro_warning(id, point_id, point_name, town, type, value_text,
                                          status, notify_status, feedback_status, device, source)
                values (?, ?, ?, ?, '雨量超限', ?, 'pending', '待通知', '—', ?, 'simulate')
                """, id, pointId, pointName, town, value, "RG-0088 翻斗式雨量计");

        jdbc.update("""
                insert into warning_log(warning_id, action, detail, operator)
                values (?, 'created', '模拟厂家平台推送预警', ?)
                """, id, operator);

        WarningDto created = get(id);
        eventService.publish("warning.created", created);
        return created;
    }

    private String findPhone(String pointId) {
        List<String> phones = jdbc.queryForList("select phone from hydro_point where id = ?", String.class, pointId);
        return phones.isEmpty() ? null : phones.get(0);
    }

    private WarningDto mapWarning(ResultSet rs, int rowNum) throws SQLException {
        OffsetDateTime createdAt = rs.getObject("created_at", OffsetDateTime.class);
        return new WarningDto(
                rs.getString("id"),
                rs.getString("time_text"),
                rs.getString("point_name"),
                rs.getString("point_id"),
                rs.getString("town"),
                rs.getString("type"),
                rs.getString("value_text"),
                rs.getString("judge_result"),
                rs.getString("notify_status"),
                rs.getString("feedback_status"),
                rs.getString("status"),
                rs.getBoolean("overdue"),
                rs.getString("device"),
                rs.getString("judge_note"),
                createdAt == null ? null : createdAt.toString()
        );
    }
}
