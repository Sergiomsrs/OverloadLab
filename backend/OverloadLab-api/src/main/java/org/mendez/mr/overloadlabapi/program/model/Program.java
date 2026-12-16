package org.mendez.mr.overloadlabapi.program.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public record Program(
        List<Level> levels,
        Maintenance maintenance
) {
}
