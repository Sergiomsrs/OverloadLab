package org.mendez.mr.overloadlabapi.config;

import org.mendez.mr.overloadlabapi.progression.ProgressionConfig;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.progression")
public record ProgressionProperties(
        Integer repeatCycleAfterConsecutiveFails,
        boolean allowTrainBeforeAvailableFrom
) {

    public ProgressionConfig toConfig() {
        return new ProgressionConfig(repeatCycleAfterConsecutiveFails, allowTrainBeforeAvailableFrom);
    }
}
