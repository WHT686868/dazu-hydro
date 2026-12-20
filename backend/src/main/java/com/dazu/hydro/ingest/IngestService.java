package com.dazu.hydro.ingest;

import com.dazu.hydro.common.ApiException;
import com.dazu.hydro.event.EventService;
import com.dazu.hydro.warning.WarningDto;
import com.dazu.hydro.warning.WarningService;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class IngestService {

    private static final DateTimeFormatter ID_TIME = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");

    private final JdbcTemplate jdbc;
    private final ObjectMapper objectMapper;
    private final EventService eventService;
    private final WarningService warningService;

    public IngestService(JdbcTemplate jdbc,
                         ObjectMapper objectMapper,
                         EventService eventService,
                         WarningService warningService) {
        this.jdbc = jdbc;
        this.objectMapper = objectMapper;
        this.eventService = eventService;
        this.warningService = warningService;
    }

    @Transactional
    public int recordTelemetry(TelemetryIngestRequest request) {
        requirePoint(request.pointCode());
        saveVendorMessage(request.msgId(), "telemetry", request);

        int accepted = 0;
        for (TelemetryIngestRequest.Metric metric : request.metrics()) {
            String normalized = normalizeMetric(metric.metric());
            OffsetDateTime ts = parseTs(metric.ts());
            accepted += jdbc.update("""
                    insert into hydro_telemetry(point_id, device_id, metric, value, ts, vendor_msg_id)
                    values (?, ?, ?, ?, ?, ?)
                    on conflict (vendor_msg_id, metric, ts) do nothing
                    """, request.pointCode(), request.deviceCode(), normalized, metric.value(), ts, request.msgId());

            switch (normalized) {
                case "rain" -> jdbc.update("""
                        update hydro_point
                        set rain = ?, rain1h = ?, status = case when status = 'offline' then 'normal' else status end,
                            updated_at = now()
                        where id = ?
                        """, metric.value(), metric.value(), request.pointCode());
                case "level" -> jdbc.update(
                        "update hydro_point set level_value = ?, updated_at = now() where id = ?",
                        metric.value(), request.pointCode());
                case "pressure" -> jdbc.update(
                        "update hydro_point set pressure = ?, updated_at = now() where id = ?",
                        metric.value(), request.pointCode());
                default -> {
                    // 其他指标仅入库，不更新点位最新值
                }
            }
        }

        eventService.publish("telemetry.updated", Map.of(
                "pointId", request.pointCode(),
                "msgId", request.msgId(),
                "accepted", accepted
        ));
        return accepted;
    }

    @Transactional
    public WarningDto recordVendorWarning(VendorWarningRequest request) {
        requirePoint(request.pointCode());
        saveVendorMessage(request.vendorWarningId(), "warning", request);

        List<String> exists = jdbc.queryForList(
                "select id from hydro_warning where vendor_warning_id = ?", String.class, request.vendorWarningId());
        if (!exists.isEmpty()) {
            return warningService.get(exists.get(0));
        }

        Map<String, Object> point = jdbc.queryForMap(
                "select id, name, town from hydro_point where id = ?", request.pointCode());
        String id = "YJ" + java.time.LocalDateTime.now().format(ID_TIME)
                + String.format("%03d", ThreadLocalRandom.current().nextInt(1000));
        String type = request.warningType() == null || request.warningType().isBlank()
                ? "水位超限" : request.warningType();
        String value = buildValueText(type, request.warningValue(), request.threshold());

        jdbc.update("""
                insert into hydro_warning(id, vendor_warning_id, point_id, point_name, town, type, value_text,
                                          status, notify_status, feedback_status, device, source)
                values (?, ?, ?, ?, ?, ?, ?, 'pending', '待通知', '—', ?, 'vendor')
                """, id, request.vendorWarningId(), request.pointCode(), point.get("name"),
                point.get("town"), type, value, request.deviceCode());

        jdbc.update("update hydro_point set status = 'alert', updated_at = now() where id = ?",
                request.pointCode());
        jdbc.update("""
                insert into warning_log(warning_id, action, detail, operator)
                values (?, 'created', '厂家平台推送预警', 'vendor')
                """, id);

        WarningDto created = warningService.get(id);
        eventService.publish("warning.created", created);
        return created;
    }

    private void requirePoint(String pointId) {
        Integer count = jdbc.queryForObject(
                "select count(*) from hydro_point where id = ?", Integer.class, pointId);
        if (count == null || count == 0) {
            throw ApiException.notFound("点位不存在：" + pointId);
        }
    }

    private void saveVendorMessage(String vendorMsgId, String type, Object payload) {
        try {
            jdbc.update("""
                    insert into vendor_message(vendor_msg_id, message_type, payload)
                    values (?, ?, ?::jsonb)
                    on conflict (vendor_msg_id) do nothing
                    """, vendorMsgId, type, objectMapper.writeValueAsString(payload));
        } catch (JsonProcessingException ex) {
            throw ApiException.badRequest("报文格式不合法");
        }
    }

    private static String normalizeMetric(String metric) {
        return switch (metric) {
            case "rainfall", "rain_1h" -> "rain";
            case "water_level", "waterLevel" -> "level";
            case "water_pressure", "waterPressure" -> "pressure";
            default -> metric;
        };
    }

    private static OffsetDateTime parseTs(String value) {
        if (value == null || value.isBlank()) {
            return OffsetDateTime.now();
        }
        try {
            return OffsetDateTime.parse(value);
        } catch (Exception ex) {
            return OffsetDateTime.now();
        }
    }

    private static String buildValueText(String type, Double value, Double threshold) {
        if (value == null) {
            return type;
        }
        if (type.contains("雨量")) {
            return String.format("%.1f mm/h（阈值 %s mm/h）", value,
                    threshold == null ? "50.0" : String.format("%.1f", threshold));
        }
        return String.format("%.2f m（阈值 %s m）", value,
                threshold == null ? "--" : String.format("%.2f", threshold));
    }
}
