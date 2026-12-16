package org.mendez.mr.overloadlabapi.training;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import org.mendez.mr.overloadlabapi.user.AppUser;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "test_result")
public class TestResult {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private AppUser user;

    @Column(name = "taken_at", nullable = false)
    private LocalDate takenAt;

    @Column(nullable = false)
    private int reps;

    @Column(name = "assigned_level_id", nullable = false)
    private String assignedLevelId;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected TestResult() {
    }

    public TestResult(AppUser user, LocalDate takenAt, int reps, String assignedLevelId, Instant createdAt) {
        this.user = user;
        this.takenAt = takenAt;
        this.reps = reps;
        this.assignedLevelId = assignedLevelId;
        this.createdAt = createdAt;
    }

    public UUID getId() {
        return id;
    }

    public AppUser getUser() {
        return user;
    }

    public LocalDate getTakenAt() {
        return takenAt;
    }

    public int getReps() {
        return reps;
    }

    public String getAssignedLevelId() {
        return assignedLevelId;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
