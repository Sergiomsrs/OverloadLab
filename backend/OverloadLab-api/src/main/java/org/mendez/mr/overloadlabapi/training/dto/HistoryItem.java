package org.mendez.mr.overloadlabapi.training.dto;

import java.time.LocalDate;
import java.util.List;

public record HistoryItem(
        String id,
        String kind,
        LocalDate date,
        Integer reps,
        String assignedLevelId,
        String workoutId,
        String levelId,
        Boolean passed,
        Integer totalReps,
        List<LoggedSetResponse> sets
) {
}
