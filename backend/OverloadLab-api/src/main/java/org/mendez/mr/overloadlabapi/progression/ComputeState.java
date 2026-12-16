package org.mendez.mr.overloadlabapi.progression;

import org.mendez.mr.overloadlabapi.program.ProgramCatalog;
import org.mendez.mr.overloadlabapi.program.model.Level;
import org.mendez.mr.overloadlabapi.program.model.NextWorkout;
import org.mendez.mr.overloadlabapi.program.model.Workout;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;

@Component
public class ComputeState {

    private static final Comparator<TrainingEvent> EVENT_ORDER = (left, right) -> {
        int byDate = left.date().compareTo(right.date());
        if (byDate != 0) {
            return byDate;
        }
        boolean leftIsTest = left instanceof TestEvent;
        boolean rightIsTest = right instanceof TestEvent;
        if (leftIsTest != rightIsTest) {
            return leftIsTest ? -1 : 1;
        }
        int byCreated = createdAt(left).compareTo(createdAt(right));
        if (byCreated != 0) {
            return byCreated;
        }
        return left.id().compareTo(right.id());
    };

    private final ProgramCatalog program;

    public ComputeState(ProgramCatalog program) {
        this.program = program;
    }

    public TrainingState compute(List<TrainingEvent> events, LocalDate today, ProgressionConfig config) {
        List<TrainingEvent> ordered = events.stream().sorted(EVENT_ORDER).toList();

        TrainingStatus status = TrainingStatus.NO_TEST;
        String levelId = null;
        String workoutId = null;
        LocalDate availableFrom = null;
        LocalDate lastEventDate = null;
        int lastTestIndex = -1;
        int consecutiveFails = 0;

        for (int index = 0; index < ordered.size(); index++) {
            TrainingEvent event = ordered.get(index);
            lastEventDate = event.date();

            if (event instanceof TestEvent test) {
                Level level = program.levelForReps(test.reps());
                status = TrainingStatus.IN_PROGRESS;
                levelId = level.id();
                workoutId = program.getFirstWorkoutId(level.id());
                availableFrom = test.date();
                lastTestIndex = index;
                consecutiveFails = 0;
                continue;
            }

            SessionEvent session = (SessionEvent) event;
            if (status == TrainingStatus.NO_TEST || levelId == null || workoutId == null) {
                continue;
            }

            Workout workout = program.getWorkout(session.workoutId());
            if (session.passed()) {
                consecutiveFails = 0;
                NextWorkout next = program.getNextWorkout(session.workoutId());
                switch (next.kind()) {
                    case WORKOUT -> {
                        levelId = next.levelId();
                        workoutId = next.workoutId();
                        status = TrainingStatus.IN_PROGRESS;
                    }
                    case LEVEL -> {
                        levelId = next.levelId();
                        workoutId = program.getFirstWorkoutId(next.levelId());
                        status = TrainingStatus.IN_PROGRESS;
                    }
                    case MAINTENANCE -> {
                        status = TrainingStatus.MAINTENANCE;
                        levelId = session.levelId();
                        workoutId = null;
                    }
                }
            } else {
                consecutiveFails++;
                levelId = session.levelId();
                workoutId = session.workoutId();
                status = TrainingStatus.IN_PROGRESS;
                Integer limit = config.repeatCycleAfterConsecutiveFails();
                if (limit != null && consecutiveFails >= limit) {
                    workoutId = program.getFirstWorkoutId(session.levelId());
                    consecutiveFails = 0;
                }
            }

            availableFrom = session.date().plusDays(workout.restAfterDays() + 1L);
        }

        int attempt = 0;
        if (workoutId != null) {
            int count = 0;
            for (int index = 0; index < ordered.size(); index++) {
                TrainingEvent event = ordered.get(index);
                if (index > lastTestIndex
                        && event instanceof SessionEvent session
                        && session.workoutId().equals(workoutId)) {
                    count++;
                }
            }
            attempt = 1 + count;
        }

        boolean canTrainToday = availableFrom == null
                ? status == TrainingStatus.IN_PROGRESS
                : !today.isBefore(availableFrom);

        return new TrainingState(status, levelId, workoutId, attempt, availableFrom, canTrainToday,
                config.allowTrainBeforeAvailableFrom(), lastEventDate);
    }

    private static Instant createdAt(TrainingEvent event) {
        return event.createdAt() == null ? Instant.EPOCH : event.createdAt();
    }
}
