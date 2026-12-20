package com.dazu.hydro.bootstrap;

import com.dazu.hydro.common.ApiResponse;
import com.dazu.hydro.point.PointDto;
import com.dazu.hydro.point.PointService;
import com.dazu.hydro.stats.StatsDto;
import com.dazu.hydro.stats.StatsService;
import com.dazu.hydro.warning.WarningDto;
import com.dazu.hydro.warning.WarningService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/bootstrap")
public class BootstrapController {

    private final PointService pointService;
    private final WarningService warningService;
    private final StatsService statsService;

    public BootstrapController(PointService pointService,
                               WarningService warningService,
                               StatsService statsService) {
        this.pointService = pointService;
        this.warningService = warningService;
        this.statsService = statsService;
    }

    @GetMapping
    public ApiResponse<Map<String, Object>> bootstrap() {
        List<PointDto> points = pointService.list(null, null, null);
        List<WarningDto> warnings = warningService.list(null, 100);
        StatsDto stats = statsService.overview();
        return ApiResponse.ok(Map.of(
                "points", points,
                "warnings", warnings,
                "stats", stats
        ));
    }
}
