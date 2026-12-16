package org.mendez.mr.overloadlabapi.training.dto;

import java.util.UUID;

public record SessionResponse(
        UUID sessionId,
        boolean passed,
        StateResponse state
) {
}
