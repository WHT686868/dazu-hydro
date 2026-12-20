package com.dazu.hydro.ingest;

import jakarta.validation.constraints.NotBlank;

public record VendorWarningRequest(
        @NotBlank(message = "vendorWarningId 不能为空") String vendorWarningId,
        @NotBlank(message = "pointCode 不能为空") String pointCode,
        String warningType,
        Double warningValue,
        Double threshold,
        String deviceCode,
        String pushTime
) {
}
