package com.dazu.hydro.stats;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Service
public class StatsService {

    private final JdbcTemplate jdbc;

    public StatsService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public StatsDto overview() {
        return new StatsDto(
                count("select count(*) from hydro_point"),
                count("select count(*) from hydro_point where status = 'alert'"),
                count("select count(*) from hydro_point where status = 'offline'"),
                count("select count(*) from hydro_warning where status = 'pending'"),
                count("select count(*) from hydro_warning where created_at >= current_date"),
                count("select count(*) from hydro_warning where created_at >= current_date and judge_result = '误报'"),
                count("select count(*) from notification_task where channel = 'sms'"),
                count("select count(*) from notification_task where channel = 'sms' and status = 'DELIVERED'"),
                count("select count(*) from notification_task where channel = 'ai_call'"),
                count("select count(*) from notification_task where channel = 'ai_call' and status = 'ANSWERED'")
        );
    }

    private int count(String sql) {
        Integer value = jdbc.queryForObject(sql, Integer.class);
        return value == null ? 0 : value;
    }
}
