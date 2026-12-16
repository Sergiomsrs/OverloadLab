package org.mendez.mr.overloadlabapi.training.dto;

import org.mendez.mr.overloadlabapi.program.model.Level;
import org.mendez.mr.overloadlabapi.program.model.Maintenance;
import org.mendez.mr.overloadlabapi.program.model.Workout;
import org.mendez.mr.overloadlabapi.progression.TrainingState;
import org.mendez.mr.overloadlabapi.progression.TrainingStatus;

import java.time.LocalDate;

public record StateResponse(
        TrainingStatus status,
        String levelId,
        String workoutId,
        int attempt,
        LocalDate availableFrom,
        boolean canTrainToday,
        boolean canTrainBeforeAvailableFrom,
        LocalDate lastEventDate,
        Level level,
        Workout workout,
        Maintenance maintenance
) {

    public static StateResponse from(TrainingState state, Level level, Workout workout, Maintenance maintenance) {
        return new StateResponse(
                state.status(),
                state.levelId(),
                state.workoutId(),
                state.attempt(),
                state.availableFrom(),
                state.canTrainToday(),
                state.canTrainBeforeAvailableFrom(),
                state.lastEventDate(),
                level,
                workout,
                maintenance
        );
    }
}
