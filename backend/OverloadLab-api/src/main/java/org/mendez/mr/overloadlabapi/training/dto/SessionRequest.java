package org.mendez.mr.overloadlabapi.training.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;

import java.time.LocalDate;
import java.util.List;

public record SessionRequest(
        @NotBlank String workoutId,
        LocalDate doneOn,
        @Valid List<SetRequest> sets
) {
}
