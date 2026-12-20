package com.dazu.hydro.seed;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class UserSeedRunner implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(UserSeedRunner.class);

    private final JdbcTemplate jdbc;
    private final PasswordEncoder passwordEncoder;

    public UserSeedRunner(JdbcTemplate jdbc, PasswordEncoder passwordEncoder) {
        this.jdbc = jdbc;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) {
        Integer count = jdbc.queryForObject("select count(*) from sys_user", Integer.class);
        if (count != null && count > 0) {
            return;
        }
        jdbc.update("insert into sys_user(username, password_hash, name, role, enabled) values (?, ?, ?, ?, true)",
                "admin", passwordEncoder.encode("admin123"), "张磊", "ADMIN");
        log.info("已初始化演示账号 admin / admin123");
    }
}
