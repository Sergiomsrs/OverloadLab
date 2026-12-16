package org.mendez.mr.overloadlabapi.training;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface TestResultRepository extends JpaRepository<TestResult, UUID> {

    List<TestResult> findByUser_IdOrderByTakenAtAscCreatedAtAsc(UUID userId);
}
