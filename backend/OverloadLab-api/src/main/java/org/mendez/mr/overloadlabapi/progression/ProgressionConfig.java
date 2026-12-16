package org.mendez.mr.overloadlabapi.progression;

public record ProgressionConfig(
        Integer repeatCycleAfterConsecutiveFails,
        boolean allowTrainBeforeAvailableFrom
) {
}
