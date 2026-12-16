package org.mendez.mr.overloadlabapi.program.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

@JsonIgnoreProperties(ignoreUnknown = true)
public record Maintenance(
        String label,
        @JsonProperty("target_reps") int targetReps
) {
}
