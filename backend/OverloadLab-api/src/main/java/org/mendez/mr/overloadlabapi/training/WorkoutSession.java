package org.mendez.mr.overloadlabapi.training;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import org.mendez.mr.overloadlabapi.user.AppUser;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "workout_session")
public class WorkoutSession {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private AppUser user;

    @Column(name = "workout_id", nullable = false)
    private String workoutId;

    @Column(name = "level_id", nullable = false)
    private String levelId;

    @Column(name = "done_on", nullable = false)
    private LocalDate doneOn;

    @Column(nullable = false)
    private boolean passed;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @OneToMany(mappedBy = "session", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<SetLog> sets = new ArrayList<>();

    protected WorkoutSession() {
    }

    public WorkoutSession(AppUser user, String workoutId, String levelId, LocalDate doneOn,
                          boolean passed, Instant createdAt) {
        this.user = user;
        this.workoutId = workoutId;
        this.levelId = levelId;
        this.doneOn = doneOn;
        this.passed = passed;
        this.createdAt = createdAt;
    }

    public void addSet(SetLog setLog) {
        setLog.setSession(this);
        sets.add(setLog);
    }

    public UUID getId() {
        return id;
    }

    public AppUser getUser() {
        return user;
    }

    public String getWorkoutId() {
        return workoutId;
    }

    public String getLevelId() {
        return levelId;
    }

    public LocalDate getDoneOn() {
        return doneOn;
    }

    public boolean isPassed() {
        return passed;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public List<SetLog> getSets() {
        return sets;
    }
}
