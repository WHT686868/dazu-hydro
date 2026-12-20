package com.dazu.hydro.point;

import com.dazu.hydro.common.ApiException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class PointService {

    private final JdbcTemplate jdbc;

    public PointService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public List<PointDto> list(String status, String town, String keyword) {
        StringBuilder sql = new StringBuilder("""
                select id, name, type, town, x, y, status, rain, rain1h, rain24,
                       level_value, level_limit, pressure, owner, phone, team, devices,
                       to_char(updated_at, 'HH24:MI:SS') as updated_text
                from hydro_point
                where 1 = 1
                """);
        List<Object> args = new ArrayList<>();
        if (status != null && !status.isBlank() && !"all".equals(status)) {
            sql.append(" and status = ?");
            args.add(status);
        }
        if (town != null && !town.isBlank()) {
            sql.append(" and town = ?");
            args.add(town);
        }
        if (keyword != null && !keyword.isBlank()) {
            sql.append(" and (name ilike ? or town ilike ? or id ilike ?)");
            String like = "%" + keyword.trim() + "%";
            args.add(like);
            args.add(like);
            args.add(like);
        }
        sql.append(" order by id");
        return jdbc.query(sql.toString(), this::mapPoint, args.toArray());
    }

    public PointDto get(String id) {
        List<PointDto> rows = jdbc.query("""
                select id, name, type, town, x, y, status, rain, rain1h, rain24,
                       level_value, level_limit, pressure, owner, phone, team, devices,
                       to_char(updated_at, 'HH24:MI:SS') as updated_text
                from hydro_point where id = ?
                """, this::mapPoint, id);
        if (rows.isEmpty()) {
            throw ApiException.notFound("点位不存在：" + id);
        }
        return rows.get(0);
    }

    public List<TelemetryDto> telemetry(String pointId, int hours) {
        int safeHours = Math.max(1, Math.min(hours, 24 * 30));
        return jdbc.query("""
                select metric, value, ts, quality
                from hydro_telemetry
                where point_id = ? and ts >= now() - (? * interval '1 hour')
                order by ts
                """, (rs, i) -> new TelemetryDto(
                rs.getString("metric"),
                rs.getDouble("value"),
                formatTs(rs),
                rs.getInt("quality")
        ), pointId, safeHours);
    }

    private PointDto mapPoint(ResultSet rs, int rowNum) throws SQLException {
        return new PointDto(
                rs.getString("id"),
                rs.getString("name"),
                rs.getString("type"),
                rs.getString("town"),
                rs.getDouble("x"),
                rs.getDouble("y"),
                rs.getString("status"),
                rs.getDouble("rain"),
                rs.getDouble("rain1h"),
                rs.getDouble("rain24"),
                rs.getDouble("level_value"),
                rs.getDouble("level_limit"),
                rs.getDouble("pressure"),
                rs.getString("owner"),
                maskPhone(rs.getString("phone")),
                rs.getString("team"),
                rs.getString("devices"),
                rs.getString("updated_text")
        );
    }

    private static String formatTs(ResultSet rs) throws SQLException {
        OffsetDateTime value = rs.getObject("ts", OffsetDateTime.class);
        return value == null ? null : value.toString();
    }

    private static String maskPhone(String phone) {
        if (phone == null || phone.length() < 7) {
            return phone;
        }
        return phone.substring(0, 3) + "****" + phone.substring(phone.length() - 4);
    }
}
