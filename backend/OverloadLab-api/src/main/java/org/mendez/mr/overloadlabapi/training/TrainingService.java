package org.mendez.mr.overloadlabapi.training;

import org.mendez.mr.overloadlabapi.common.exception.ConflictException;
import org.mendez.mr.overloadlabapi.common.exception.NotFoundException;
import org.mendez.mr.overloadlabapi.config.ProgressionProperties;
import org.mendez.mr.overloadlabapi.program.ProgramCatalog;
import org.mendez.mr.overloadlabapi.program.model.Level;
import org.mendez.mr.overloadlabapi.program.model.Maintenance;
import org.mendez.mr.overloadlabapi.program.model.ProgramSet;
import org.mendez.mr.overloadlabapi.program.model.Workout;
import org.mendez.mr.overloadlabapi.progression.ComputeState;
import org.mendez.mr.overloadlabapi.progression.EvaluateSession;
import org.mendez.mr.overloadlabapi.progression.LoggedSet;
import org.mendez.mr.overloadlabapi.progression.SessionEvent;
import org.mendez.mr.overloadlabapi.progression.TestEvent;
import org.mendez.mr.overloadlabapi.progression.TrainingEvent;
import org.mendez.mr.overloadlabapi.progression.TrainingState;
import org.mendez.mr.overloadlabapi.progression.TrainingStatus;
import org.mendez.mr.overloadlabapi.training.dto.HistoryItem;
import org.mendez.mr.overloadlabapi.training.dto.LoggedSetResponse;
import org.mendez.mr.overloadlabapi.training.dto.PageResponse;
import org.mendez.mr.overloadlabapi.training.dto.SessionRequest;
import org.mendez.mr.overloadlabapi.training.dto.SessionResponse;
import org.mendez.mr.overloadlabapi.training.dto.SetRequest;
import org.mendez.mr.overloadlabapi.training.dto.StateResponse;
import org.mendez.mr.overloadlabapi.training.dto.TestRequest;
import org.mendez.mr.overloadlabapi.training.dto.TestResponse;
import org.mendez.mr.overloadlabapi.user.AppUser;
import org.mendez.mr.overloadlabapi.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class TrainingService {

    private final ProgramCatalog program;
    private final ComputeState computeState;
    private final EvaluateSession evaluateSession;
    private final UserRepository users;
    private final TestResultRepository tests;
    private final WorkoutSessionRepository sessions;
    private final ProgressionProperties progressionProperties;
    private final Clock clock;

    public TrainingService(ProgramCatalog program,
                           ComputeState computeState,
                           EvaluateSession evaluateSession,
                           UserRepository users,
                           TestResultRepository tests,
                           WorkoutSessionRepository sessions,
                           ProgressionProperties progressionProperties,
                           Clock clock) {
        this.program = program;
        this.computeState = computeState;
        this.evaluateSession = evaluateSession;
        this.users = users;
        this.tests = tests;
        this.sessions = sessions;
        this.progressionProperties = progressionProperties;
        this.clock = clock;
    }

    public StateResponse getState(UUID userId) {
        return buildState(userId, LocalDate.now(clock));
    }

    @Transactional
    public TestResponse registerTest(UUID userId, TestRequest request) {
        AppUser user = requireUser(userId);
        Level level = program.levelForReps(request.reps());
        LocalDate today = LocalDate.now(clock);
        LocalDate takenOn = request.takenOn() == null ? today : request.takenOn();
        if (takenOn.isAfter(today)) {
            throw new IllegalArgumentException("La fecha del test no puede ser futura");
        }

        TestResult result = new TestResult(user, takenOn, request.reps(), level.id(), clock.instant());
        tests.save(result);

        StateResponse state = buildState(userId, today);
        return new TestResponse(result.getId(), takenOn, request.reps(), level.id(), level.order(), state);
    }

    @Transactional
    public SessionResponse saveSession(UUID userId, SessionRequest request) {
        AppUser user = requireUser(userId);
        LocalDate today = LocalDate.now(clock);
        LocalDate doneOn = request.doneOn() == null ? today : request.doneOn();
        if (doneOn.isAfter(today)) {
            throw new IllegalArgumentException("La fecha de la sesion no puede ser futura");
        }
        String workoutId = request.workoutId();
        Workout workout = program.getWorkout(workoutId);

        TrainingState current = computeState.compute(loadEvents(userId), doneOn, progressionProperties.toConfig());
        if (current.status() == TrainingStatus.NO_TEST) {
            throw new ConflictException("Primero debes registrar un test inicial");
        }
        if (current.status() == TrainingStatus.MAINTENANCE || current.workoutId() == null) {
            throw new ConflictException("El programa esta completado; no hay sesiones pendientes");
        }
        if (!current.workoutId().equals(workoutId)) {
            throw new ConflictException("La sesion que toca es " + current.workoutId());
        }
        if (!progressionProperties.allowTrainBeforeAvailableFrom()
                && current.availableFrom() != null
                && doneOn.isBefore(current.availableFrom())) {
            throw new ConflictException("Aun no puedes entrenar. Disponible desde " + current.availableFrom());
        }

        List<SetRequest> inputSets = request.sets() == null ? List.of() : request.sets();
        Map<Integer, ProgramSet> definitions = new LinkedHashMap<>();
        for (ProgramSet definition : workout.sets()) {
            definitions.put(definition.n(), definition);
        }

        Set<Integer> seen = new HashSet<>();
        List<LoggedSet> logged = new ArrayList<>();
        for (SetRequest input : inputSets) {
            if (!seen.add(input.n())) {
                throw new IllegalArgumentException("Serie duplicada: " + input.n());
            }
            if (!definitions.containsKey(input.n())) {
                throw new IllegalArgumentException("La serie " + input.n() + " no existe en " + workoutId);
            }
            logged.add(new LoggedSet(input.n(), input.repsDone()));
        }

        boolean passed = evaluateSession.evaluate(workout, logged);
        String levelId = program.getWorkoutLevelId(workoutId);

        WorkoutSession session = new WorkoutSession(user, workoutId, levelId, doneOn, passed, clock.instant());
        for (SetRequest input : inputSets) {
            ProgramSet definition = definitions.get(input.n());
            session.addSet(new SetLog(
                    definition.n(),
                    definition.type(),
                    definition.reps(),
                    definition.minReps(),
                    input.repsDone()
            ));
        }
        sessions.save(session);

        StateResponse state = buildState(userId, LocalDate.now(clock));
        return new SessionResponse(session.getId(), passed, state);
    }

    @Transactional(readOnly = true)
    public PageResponse<HistoryItem> history(UUID userId, int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(100, Math.max(1, size));

        List<SortableItem> items = new ArrayList<>();
        for (TestResult test : tests.findByUser_IdOrderByTakenAtAscCreatedAtAsc(userId)) {
            HistoryItem item = new HistoryItem(
                    test.getId().toString(),
                    "test",
                    test.getTakenAt(),
                    test.getReps(),
                    test.getAssignedLevelId(),
                    null,
                    null,
                    null,
                    null,
                    null
            );
            items.add(new SortableItem(item, test.getCreatedAt()));
        }

        for (WorkoutSession session : sessions.findByUser_IdOrderByDoneOnAscCreatedAtAsc(userId)) {
            List<LoggedSetResponse> sets = session.getSets().stream()
                    .map(set -> new LoggedSetResponse(
                            set.getSetN(),
                            set.getType(),
                            set.getTargetReps(),
                            set.getMinReps(),
                            set.getRepsDone()))
                    .toList();
            int totalReps = session.getSets().stream().mapToInt(SetLog::getRepsDone).sum();
            HistoryItem item = new HistoryItem(
                    session.getId().toString(),
                    "session",
                    session.getDoneOn(),
                    null,
                    null,
                    session.getWorkoutId(),
                    session.getLevelId(),
                    session.isPassed(),
                    totalReps,
                    sets
            );
            items.add(new SortableItem(item, session.getCreatedAt()));
        }

        items.sort(Comparator
                .comparing((SortableItem item) -> item.item().date()).reversed()
                .thenComparing(item -> !"session".equals(item.item().kind()))
                .thenComparing(SortableItem::createdAt, Comparator.reverseOrder())
                .thenComparing(item -> item.item().id(), Comparator.reverseOrder()));

        int from = Math.min(safePage * safeSize, items.size());
        int to = Math.min(from + safeSize, items.size());
        List<HistoryItem> content = items.subList(from, to).stream().map(SortableItem::item).toList();
        int totalPages = items.isEmpty() ? 0 : (int) Math.ceil((double) items.size() / safeSize);

        return new PageResponse<>(content, safePage, safeSize, items.size(), totalPages);
    }

    private StateResponse buildState(UUID userId, LocalDate today) {
        TrainingState state = computeState.compute(loadEvents(userId), today, progressionProperties.toConfig());
        Level level = state.levelId() == null ? null : program.getLevel(state.levelId());
        Workout workout = state.workoutId() == null ? null : program.getWorkout(state.workoutId());
        Maintenance maintenance = state.status() == TrainingStatus.MAINTENANCE
                ? program.getProgram().maintenance()
                : null;
        return StateResponse.from(state, level, workout, maintenance);
    }

    private List<TrainingEvent> loadEvents(UUID userId) {
        List<TrainingEvent> events = new ArrayList<>();
        for (TestResult test : tests.findByUser_IdOrderByTakenAtAscCreatedAtAsc(userId)) {
            events.add(new TestEvent(
                    test.getId().toString(),
                    test.getTakenAt(),
                    test.getReps(),
                    test.getCreatedAt()
            ));
        }
        for (WorkoutSession session : sessions.findByUser_IdOrderByDoneOnAscCreatedAtAsc(userId)) {
            events.add(new SessionEvent(
                    session.getId().toString(),
                    session.getDoneOn(),
                    session.getWorkoutId(),
                    session.getLevelId(),
                    session.isPassed(),
                    session.getCreatedAt()
            ));
        }
        return events;
    }

    private AppUser requireUser(UUID userId) {
        return users.findById(userId)
                .orElseThrow(() -> new NotFoundException("Usuario no encontrado"));
    }

    private record SortableItem(HistoryItem item, Instant createdAt) {
    }
}
