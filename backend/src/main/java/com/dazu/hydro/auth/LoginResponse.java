package com.dazu.hydro.auth;

public record LoginResponse(
        String token,
        String username,
        String name,
        String role
) {
}
