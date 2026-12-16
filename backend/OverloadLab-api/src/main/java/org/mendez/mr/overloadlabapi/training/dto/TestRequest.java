package org.mendez.mr.overloadlabapi.training.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record TestRequest(
        @NotNull @Min(0) Integer reps,
        LocalDate takenOn
) {
}
