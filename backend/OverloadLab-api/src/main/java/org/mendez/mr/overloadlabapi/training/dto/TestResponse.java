package org.mendez.mr.overloadlabapi.training.dto;

import java.time.LocalDate;
import java.util.UUID;

public record TestResponse(
        UUID id,
        LocalDate takenOn,
        int reps,
        String assignedLevelId,
        int levelOrder,
        StateResponse state
) {
}
