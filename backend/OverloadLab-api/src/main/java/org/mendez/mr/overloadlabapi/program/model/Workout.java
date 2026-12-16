package org.mendez.mr.overloadlabapi.program.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public record Workout(
        String id,
        int day,
        @JsonProperty("rest_seconds") int restSeconds,
        @JsonProperty("rest_after_days") int restAfterDays,
        @JsonProperty("planned_reps_min") int plannedRepsMin,
        List<ProgramSet> sets
) {
}
