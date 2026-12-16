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
import jakarta.persistence.UniqueConstraint;

import java.util.UUID;

@Entity
@Table(name = "set_log", uniqueConstraints = {
        @UniqueConstraint(name = "uk_set_log_session_set", columnNames = {"session_id", "set_n"})
})
public class SetLog {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "session_id", nullable = false)
    private WorkoutSession session;

    @Column(name = "set_n", nullable = false)
    private int setN;

    @Column(nullable = false)
    private String type;

    @Column(name = "target_reps")
    private Integer targetReps;

    @Column(name = "min_reps")
    private Integer minReps;

    @Column(name = "reps_done", nullable = false)
    private int repsDone;

    protected SetLog() {
    }

    public SetLog(int setN, String type, Integer targetReps, Integer minReps, int repsDone) {
        this.setN = setN;
        this.type = type;
        this.targetReps = targetReps;
        this.minReps = minReps;
        this.repsDone = repsDone;
    }

    public UUID getId() {
        return id;
    }

    public WorkoutSession getSession() {
        return session;
    }

    void setSession(WorkoutSession session) {
        this.session = session;
    }

    public int getSetN() {
        return setN;
    }

    public String getType() {
        return type;
    }

    public Integer getTargetReps() {
        return targetReps;
    }

    public Integer getMinReps() {
        return minReps;
    }

    public int getRepsDone() {
        return repsDone;
    }
}
