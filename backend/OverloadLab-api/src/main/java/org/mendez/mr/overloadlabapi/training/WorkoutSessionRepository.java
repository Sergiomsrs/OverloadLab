package org.mendez.mr.overloadlabapi.training;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface WorkoutSessionRepository extends JpaRepository<WorkoutSession, UUID> {

    @EntityGraph(attributePaths = "sets")
    List<WorkoutSession> findByUser_IdOrderByDoneOnAscCreatedAtAsc(UUID userId);
}
