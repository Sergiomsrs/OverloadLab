package org.mendez.mr.overloadlabapi.progression;

import java.time.Instant;
import java.time.LocalDate;

public record SessionEvent(
        String id,
        LocalDate date,
        String workoutId,
        String levelId,
        boolean passed,
        Instant createdAt
) implements TrainingEvent {
}
