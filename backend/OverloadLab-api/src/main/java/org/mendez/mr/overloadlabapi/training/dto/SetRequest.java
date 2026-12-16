package org.mendez.mr.overloadlabapi.training.dto;

import jakarta.validation.constraints.Min;

public record SetRequest(
        @Min(1) int n,
        @Min(0) int repsDone
) {
}
