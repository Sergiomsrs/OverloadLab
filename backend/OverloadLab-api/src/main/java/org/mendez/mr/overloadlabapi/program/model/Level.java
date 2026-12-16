package org.mendez.mr.overloadlabapi.program.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public record Level(
        String id,
        int order,
        String label,
        @JsonProperty("test_min") int testMin,
        @JsonProperty("test_max") Integer testMax,
        @JsonProperty("sessions_per_cycle") int sessionsPerCycle,
        List<Workout> workouts
) {

    public boolean covers(int reps) {
        return reps >= testMin && (testMax == null || reps <= testMax);
    }
}
