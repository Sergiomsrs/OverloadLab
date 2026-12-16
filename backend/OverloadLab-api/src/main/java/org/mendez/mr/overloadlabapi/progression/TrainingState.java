package org.mendez.mr.overloadlabapi.progression;

import java.time.LocalDate;

public record TrainingState(
        TrainingStatus status,
        String levelId,
        String workoutId,
        int attempt,
        LocalDate availableFrom,
        boolean canTrainToday,
        boolean canTrainBeforeAvailableFrom,
        LocalDate lastEventDate
) {
}
