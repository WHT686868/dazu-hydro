package com.dazu.hydro.point;

public record PointDto(
        String id,
        String name,
        String type,
        String town,
        double x,
        double y,
        String status,
        double rain,
        double rain1h,
        double rain24,
        double level,
        double limit,
        double pressure,
        String owner,
        String phone,
        String team,
        String devices,
        String updated
) {
}
