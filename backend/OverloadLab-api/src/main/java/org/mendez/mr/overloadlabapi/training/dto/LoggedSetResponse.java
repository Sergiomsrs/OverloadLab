package org.mendez.mr.overloadlabapi.training.dto;

public record LoggedSetResponse(
        int setNumber,
        String type,
        Integer targetReps,
        Integer minReps,
        int repsDone
) {
}
