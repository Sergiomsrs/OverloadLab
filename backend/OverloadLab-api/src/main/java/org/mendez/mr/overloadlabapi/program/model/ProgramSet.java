package org.mendez.mr.overloadlabapi.program.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

@JsonIgnoreProperties(ignoreUnknown = true)
public record ProgramSet(
        int n,
        String type,
        Integer reps,
        @JsonProperty("min_reps") Integer minReps
) {

    public boolean isFixed() {
        return "fixed".equals(type);
    }

    public boolean isAmrap() {
        return "amrap".equals(type);
    }

    public int requiredReps() {
        if (isAmrap()) {
            return minReps == null ? 0 : minReps;
        }
        return reps == null ? 0 : reps;
    }
}
