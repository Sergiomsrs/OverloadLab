package org.mendez.mr.overloadlabapi.program;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class ProgramCatalogTest {

    private final ProgramCatalog program = new ProgramCatalog();

    @Test
    void resolvesLevelBoundariesIncludingFiveAndSixtyOne() {
        assertEquals("lt5", program.levelForReps(0).id());
        assertEquals("lt5", program.levelForReps(4).id());
        assertEquals("6-10", program.levelForReps(5).id());
        assertEquals("6-10", program.levelForReps(10).id());
        assertEquals("60+", program.levelForReps(61).id());
        assertEquals("60+", program.levelForReps(500).id());
    }

    @Test
    void rejectsNegativeReps() {
        assertThrows(IllegalArgumentException.class, () -> program.levelForReps(-1));
    }

    @Test
    void exposesFirstWorkoutAndNextWorkout() {
        assertEquals("lt5-D1", program.getFirstWorkoutId("lt5"));
        assertEquals("lt5-D2", program.getNextWorkout("lt5-D1").workoutId());
        assertEquals("6-10", program.getNextWorkout("lt5-D6").levelId());
        assertEquals("60+-D2", program.getNextWorkout("60+-D1").workoutId());
    }
}
