package com.dazu.hydro.warning;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record JudgeRequest(
        @NotBlank(message = "研判结论不能为空")
        @Pattern(regexp = "real|false", message = "研判结论必须为 real 或 false")
        String result,
        String note
) {
}
