package org.mendez.mr.overloadlabapi.progression;

import org.junit.jupiter.api.Test;
import org.mendez.mr.overloadlabapi.program.ProgramCatalog;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.concurrent.atomic.AtomicLong;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class ComputeStateTest {

    private static final LocalDate MONDAY = LocalDate.of(2026, 1, 5);
    private static final LocalDate TUESDAY = MONDAY.plusDays(1);
    private static final LocalDate WEDNESDAY = MONDAY.plusDays(2);
    private static final LocalDate THURSDAY = MONDAY.plusDays(3);
    private static final LocalDate FRIDAY = MONDAY.plusDays(4);
    private static final LocalDate NEXT_MONDAY = MONDAY.plusDays(7);

    private final ProgramCatalog program = new ProgramCatalog();
    private final ComputeState compute = new ComputeState(program);
    private final ProgressionConfig config = new ProgressionConfig(null, true);
    private final AtomicLong sequence = new AtomicLong();

    @Test
    void startsInProgressAfterInitialTestAvailableSameDay() {
        TrainingState state = compute.compute(List.of(test(MONDAY, 5)), MONDAY, config);

        assertEquals(TrainingStatus.IN_PROGRESS, state.status());
        assertEquals("6-10", state.levelId());
        assertEquals("6-10-D1", state.workoutId());
        assertEquals(1, state.attempt());
        assertEquals(MONDAY, state.availableFrom());
        assertTrue(state.canTrainToday());
        assertTrue(state.canTrainBeforeAvailableFrom());
    }

    @Test
    void noTestMeansNotStartedAndCannotTrain() {
        TrainingState state = compute.compute(List.of(), MONDAY, config);

        assertEquals(TrainingStatus.NO_TEST, state.status());
        assertNull(state.workoutId());
        assertFalse(state.canTrainToday());
    }

    @Test
    void passedSessionAdvancesToNextWorkout() {
        TrainingState state = compute.compute(List.of(
                test(MONDAY, 5),
                session(MONDAY, "6-10-D1", true)
        ), MONDAY, config);

        assertEquals("6-10-D2", state.workoutId());
        assertEquals(1, state.attempt());
    }

    @Test
    void lastWorkoutOfLevelMovesToNextLevel() {
        TrainingState state = compute.compute(List.of(
                test(MONDAY, 32),
                session(MONDAY, "31-35-D1", true),
                session(WEDNESDAY, "31-35-D2", true),
                session(FRIDAY, "31-35-D3", true)
        ), FRIDAY, config);

        assertEquals("36-40", state.levelId());
        assertEquals("36-40-D1", state.workoutId());
    }

    @Test
    void lastWorkoutOfLastLevelMovesToMaintenance() {
        TrainingState state = compute.compute(List.of(
                test(MONDAY, 61),
                session(MONDAY, "60+-D1", true),
                session(WEDNESDAY, "60+-D2", true),
                session(FRIDAY, "60+-D3", true)
        ), FRIDAY, config);

        assertEquals(TrainingStatus.MAINTENANCE, state.status());
        assertNull(state.workoutId());
        assertEquals("60+", state.levelId());
        assertFalse(state.canTrainToday());
    }

    @Test
    void failedSessionRepeatsAndRespectsOneRestDay() {
        TrainingState state = compute.compute(List.of(
                test(MONDAY, 0),
                session(MONDAY, "lt5-D1", false)
        ), TUESDAY, config);

        assertEquals("lt5-D1", state.workoutId());
        assertEquals(WEDNESDAY, state.availableFrom());
        assertFalse(state.canTrainToday());
        assertEquals(2, state.attempt());

        TrainingState onWednesday = compute.compute(List.of(
                test(MONDAY, 0),
                session(MONDAY, "lt5-D1", false)
        ), WEDNESDAY, config);
        assertTrue(onWednesday.canTrainToday());
    }

    @Test
    void exposesWhetherTrainingBeforeAvailableFromIsAllowed() {
        ProgressionConfig strict = new ProgressionConfig(null, false);
        TrainingState state = compute.compute(List.of(
                test(MONDAY, 0),
                session(MONDAY, "lt5-D1", false)
        ), TUESDAY, strict);

        assertFalse(state.canTrainToday());
        assertFalse(state.canTrainBeforeAvailableFrom());
    }

    @Test
    void failedSessionWithTwoRestDaysKeepsPlayerResting() {
        TrainingState state = compute.compute(List.of(
                test(MONDAY, 0),
                session(MONDAY, "lt5-D1", true),
                session(WEDNESDAY, "lt5-D2", true),
                session(FRIDAY, "lt5-D3", false)
        ), FRIDAY, config);

        assertEquals("lt5-D3", state.workoutId());
        assertEquals(NEXT_MONDAY, state.availableFrom());
    }

    @Test
    void newTestResetsLevelAndAttempt() {
        TrainingState state = compute.compute(List.of(
                test(MONDAY, 0),
                session(MONDAY, "lt5-D1", true),
                test(WEDNESDAY, 61)
        ), WEDNESDAY, config);

        assertEquals("60+", state.levelId());
        assertEquals("60+-D1", state.workoutId());
        assertEquals(1, state.attempt());
    }

    @Test
    void repeatedFailureResetsCycleWhenEnabled() {
        ProgressionConfig withReset = new ProgressionConfig(2, true);
        TrainingState state = compute.compute(List.of(
                test(MONDAY, 5),
                session(MONDAY, "6-10-D1", true),
                session(WEDNESDAY, "6-10-D2", false),
                session(FRIDAY, "6-10-D2", false)
        ), FRIDAY, withReset);

        assertEquals("6-10-D1", state.workoutId());
    }

    @Test
    void repeatedFailureKeepsWorkoutWhenResetDisabled() {
        TrainingState state = compute.compute(List.of(
                test(MONDAY, 5),
                session(MONDAY, "6-10-D1", true),
                session(WEDNESDAY, "6-10-D2", false),
                session(FRIDAY, "6-10-D2", false)
        ), FRIDAY, config);

        assertEquals("6-10-D2", state.workoutId());
    }

    private TestEvent test(LocalDate date, int reps) {
        long order = sequence.incrementAndGet();
        return new TestEvent("t-" + order, date, reps, Instant.EPOCH.plusSeconds(order));
    }

    private SessionEvent session(LocalDate date, String workoutId, boolean passed) {
        long order = sequence.incrementAndGet();
        return new SessionEvent(
                "s-" + order,
                date,
                workoutId,
                program.getWorkoutLevelId(workoutId),
                passed,
                Instant.EPOCH.plusSeconds(order)
        );
    }
}
