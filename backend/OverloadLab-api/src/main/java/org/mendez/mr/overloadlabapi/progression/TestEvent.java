package org.mendez.mr.overloadlabapi.progression;

import java.time.Instant;
import java.time.LocalDate;

public record TestEvent(
        String id,
        LocalDate date,
        int reps,
        Instant createdAt
) implements TrainingEvent {
}
