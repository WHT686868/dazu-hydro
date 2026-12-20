package com.dazu.hydro.point;

import com.dazu.hydro.common.ApiResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/points")
public class PointController {

    private final PointService pointService;

    public PointController(PointService pointService) {
        this.pointService = pointService;
    }

    @GetMapping
    public ApiResponse<List<PointDto>> list(@RequestParam(required = false) String status,
                                            @RequestParam(required = false) String town,
                                            @RequestParam(required = false) String q) {
        return ApiResponse.ok(pointService.list(status, town, q));
    }

    @GetMapping("/{id}")
    public ApiResponse<PointDto> get(@PathVariable String id) {
        return ApiResponse.ok(pointService.get(id));
    }

    @GetMapping("/{id}/telemetry")
    public ApiResponse<List<TelemetryDto>> telemetry(@PathVariable String id,
                                                     @RequestParam(defaultValue = "24") int hours) {
        return ApiResponse.ok(pointService.telemetry(id, hours));
    }
}
