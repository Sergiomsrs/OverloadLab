package org.mendez.mr.overloadlabapi.progression;

import java.time.Instant;
import java.time.LocalDate;

public sealed interface TrainingEvent permits TestEvent, SessionEvent {

    String id();

    LocalDate date();

    Instant createdAt();
}
