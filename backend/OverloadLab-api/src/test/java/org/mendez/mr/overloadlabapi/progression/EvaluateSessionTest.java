package org.mendez.mr.overloadlabapi.progression;

import org.junit.jupiter.api.Test;
import org.mendez.mr.overloadlabapi.program.ProgramCatalog;
import org.mendez.mr.overloadlabapi.program.model.Workout;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class EvaluateSessionTest {

    private final ProgramCatalog program = new ProgramCatalog();
    private final EvaluateSession evaluate = new EvaluateSession();
    private final Workout workout = program.getWorkout("lt5-D1");

    @Test
    void passesWhenAllFixedSetsAndAmrapMinimumAreMet() {
        assertTrue(evaluate.evaluate(workout, List.of(
                new LoggedSet(1, 2),
                new LoggedSet(2, 3),
                new LoggedSet(3, 2),
                new LoggedSet(4, 2),
                new LoggedSet(5, 3)
        )));
    }

    @Test
    void failsWhenAmrapIsBelowMinimum() {
        assertFalse(evaluate.evaluate(workout, List.of(
                new LoggedSet(1, 2),
                new LoggedSet(2, 3),
                new LoggedSet(3, 2),
                new LoggedSet(4, 2),
                new LoggedSet(5, 2)
        )));
    }

    @Test
    void failsWhenAFixedSetIsNotCompleted() {
        assertFalse(evaluate.evaluate(workout, List.of(
                new LoggedSet(1, 2),
                new LoggedSet(2, 2),
                new LoggedSet(3, 2),
                new LoggedSet(4, 2),
                new LoggedSet(5, 5)
        )));
    }

    @Test
    void failsWhenSetsAreMissing() {
        assertFalse(evaluate.evaluate(workout, List.of(
                new LoggedSet(1, 2),
                new LoggedSet(2, 3)
        )));
    }
}
