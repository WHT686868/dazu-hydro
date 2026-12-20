package com.dazu.hydro.ingest;

import com.dazu.hydro.common.ApiException;
import com.dazu.hydro.common.ApiResponse;
import com.dazu.hydro.warning.WarningDto;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/ingest")
public class IngestController {

    private final IngestService ingestService;
    private final String vendorKey;

    public IngestController(IngestService ingestService,
                            @Value("${app.vendor.key}") String vendorKey) {
        this.ingestService = ingestService;
        this.vendorKey = vendorKey;
    }

    @PostMapping("/telemetry")
    public ApiResponse<Map<String, Object>> telemetry(
            @RequestHeader(value = "X-Vendor-Key", required = false) String key,
            @Valid @RequestBody TelemetryIngestRequest request) {
        verify(key);
        int accepted = ingestService.recordTelemetry(request);
        return ApiResponse.ok(Map.of("accepted", accepted));
    }

    @PostMapping("/warnings")
    public ApiResponse<WarningDto> warning(
            @RequestHeader(value = "X-Vendor-Key", required = false) String key,
            @Valid @RequestBody VendorWarningRequest request) {
        verify(key);
        return ApiResponse.ok(ingestService.recordVendorWarning(request));
    }

    private void verify(String key) {
        if (key == null || !vendorKey.equals(key)) {
            throw ApiException.unauthorized("厂家接入密钥不合法");
        }
    }
}
