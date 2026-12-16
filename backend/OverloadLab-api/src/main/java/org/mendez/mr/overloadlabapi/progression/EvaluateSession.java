package org.mendez.mr.overloadlabapi.progression;

import org.mendez.mr.overloadlabapi.program.model.ProgramSet;
import org.mendez.mr.overloadlabapi.program.model.Workout;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class EvaluateSession {

    public boolean evaluate(Workout workout, List<LoggedSet> sets) {
        for (ProgramSet definition : workout.sets()) {
            LoggedSet logged = sets.stream()
                    .filter(set -> set.setNumber() == definition.n())
                    .findFirst()
                    .orElse(null);
            if (logged == null || logged.repsDone() < definition.requiredReps()) {
                return false;
            }
        }
        return true;
    }
}
