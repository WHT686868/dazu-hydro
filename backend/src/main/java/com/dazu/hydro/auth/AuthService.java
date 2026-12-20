package com.dazu.hydro.auth;

import com.dazu.hydro.common.ApiException;
import com.dazu.hydro.security.JwtService;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class AuthService {

    private final JdbcTemplate jdbc;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(JdbcTemplate jdbc, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.jdbc = jdbc;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public LoginResponse login(LoginRequest request) {
        List<Map<String, Object>> rows = jdbc.queryForList(
                "select username, password_hash, name, role, enabled from sys_user where username = ?",
                request.username());
        if (rows.isEmpty()) {
            throw ApiException.unauthorized("用户名或密码错误");
        }
        Map<String, Object> user = rows.get(0);
        if (!Boolean.TRUE.equals(user.get("enabled"))) {
            throw ApiException.unauthorized("账号已停用");
        }
        if (!passwordEncoder.matches(request.password(), String.valueOf(user.get("password_hash")))) {
            throw ApiException.unauthorized("用户名或密码错误");
        }
        String username = String.valueOf(user.get("username"));
        String name = String.valueOf(user.get("name"));
        String role = String.valueOf(user.get("role"));
        String token = jwtService.issue(username, name, role);
        return new LoginResponse(token, username, name, role);
    }
}
