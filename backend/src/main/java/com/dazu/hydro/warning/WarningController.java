package com.dazu.hydro.warning;

import com.dazu.hydro.common.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/warnings")
public class WarningController {

    private final WarningService warningService;

    public WarningController(WarningService warningService) {
        this.warningService = warningService;
    }

    @GetMapping
    public ApiResponse<List<WarningDto>> list(@RequestParam(required = false) String status,
                                              @RequestParam(defaultValue = "100") int limit) {
        return ApiResponse.ok(warningService.list(status, limit));
    }

    @GetMapping("/{id}")
    public ApiResponse<WarningDto> get(@PathVariable String id) {
        return ApiResponse.ok(warningService.get(id));
    }

    @PostMapping("/{id}/judge")
    public ApiResponse<WarningDto> judge(@PathVariable String id,
                                         @Valid @RequestBody JudgeRequest request,
                                         Authentication authentication) {
        String operator = authentication == null ? "system" : authentication.getName();
        return ApiResponse.ok(warningService.judge(id, request, operator));
    }

    @PostMapping("/simulate")
    public ApiResponse<WarningDto> simulate(Authentication authentication) {
        String operator = authentication == null ? "system" : authentication.getName();
        return ApiResponse.ok(warningService.simulate(operator));
    }
}
