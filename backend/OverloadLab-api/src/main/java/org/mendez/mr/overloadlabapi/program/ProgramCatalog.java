package org.mendez.mr.overloadlabapi.program;

import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.mendez.mr.overloadlabapi.common.exception.NotFoundException;
import org.mendez.mr.overloadlabapi.program.model.Level;
import org.mendez.mr.overloadlabapi.program.model.NextWorkout;
import org.mendez.mr.overloadlabapi.program.model.Program;
import org.mendez.mr.overloadlabapi.program.model.ProgramSet;
import org.mendez.mr.overloadlabapi.program.model.Workout;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Component
public class ProgramCatalog {

    private static final String PROGRAM_RESOURCE = "program/progresion_flexiones.json";

    private final Program program;
    private final List<Level> levels;
    private final Map<String, Level> levelsById;
    private final Map<String, Workout> workoutsById;
    private final Map<String, String> levelIdByWorkoutId;

    public ProgramCatalog() {
        this.program = load();
        this.levels = program.levels().stream()
                .sorted(Comparator.comparingInt(Level::order))
                .toList();

        Map<String, Level> byId = new LinkedHashMap<>();
        Map<String, Workout> workouts = new LinkedHashMap<>();
        Map<String, String> workoutLevel = new LinkedHashMap<>();
        for (Level level : levels) {
            byId.put(level.id(), level);
            for (Workout workout : level.workouts()) {
                workouts.put(workout.id(), workout);
                workoutLevel.put(workout.id(), level.id());
            }
        }
        this.levelsById = Map.copyOf(byId);
        this.workoutsById = Map.copyOf(workouts);
        this.levelIdByWorkoutId = Map.copyOf(workoutLevel);
    }

    public Program getProgram() {
        return program;
    }

    public List<Level> getLevels() {
        return levels;
    }

    public Level getLevel(String levelId) {
        Level level = levelsById.get(levelId);
        if (level == null) {
            throw new NotFoundException("Nivel no encontrado: " + levelId);
        }
        return level;
    }

    public Workout getWorkout(String workoutId) {
        Workout workout = workoutsById.get(workoutId);
        if (workout == null) {
            throw new NotFoundException("Sesion no encontrada: " + workoutId);
        }
        return workout;
    }

    public String getWorkoutLevelId(String workoutId) {
        String levelId = levelIdByWorkoutId.get(workoutId);
        if (levelId == null) {
            throw new NotFoundException("Nivel no encontrado para la sesion: " + workoutId);
        }
        return levelId;
    }

    public Level levelForReps(int reps) {
        if (reps < 0) {
            throw new IllegalArgumentException("Las repeticiones no pueden ser negativas");
        }
        return levels.stream()
                .filter(level -> level.covers(reps))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("No hay nivel para " + reps + " repeticiones"));
    }

    public String getFirstWorkoutId(String levelId) {
        return getLevel(levelId).workouts().getFirst().id();
    }

    public NextWorkout getNextWorkout(String workoutId) {
        String levelId = getWorkoutLevelId(workoutId);
        Level level = getLevel(levelId);
        int index = -1;
        for (int i = 0; i < level.workouts().size(); i++) {
            if (level.workouts().get(i).id().equals(workoutId)) {
                index = i;
                break;
            }
        }
        if (index < 0) {
            throw new NotFoundException("Sesion no encontrada en el nivel: " + workoutId);
        }
        if (index < level.workouts().size() - 1) {
            return NextWorkout.workout(levelId, level.workouts().get(index + 1).id());
        }
        Level nextLevel = levels.stream()
                .filter(item -> item.order() == level.order() + 1)
                .findFirst()
                .orElse(null);
        if (nextLevel == null) {
            return NextWorkout.maintenance();
        }
        return NextWorkout.level(nextLevel.id());
    }

    private Program load() {
        ObjectMapper mapper = new ObjectMapper()
                .configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);
        try (InputStream input = new ClassPathResource(PROGRAM_RESOURCE).getInputStream()) {
            Program parsed = mapper.readValue(input, Program.class);
            validate(parsed);
            return parsed;
        } catch (IOException exception) {
            throw new IllegalStateException("No se pudo cargar el programa de entrenamiento", exception);
        }
    }

    private void validate(Program parsed) {
        if (parsed == null || parsed.levels() == null || parsed.levels().isEmpty()) {
            throw new IllegalStateException("El programa no contiene niveles");
        }
        if (parsed.maintenance() == null) {
            throw new IllegalStateException("El programa no contiene la rutina de mantenimiento");
        }

        List<String> levelIds = new ArrayList<>();
        List<String> workoutIds = new ArrayList<>();
        for (Level level : parsed.levels()) {
            if (level.id() == null || level.id().isBlank()) {
                throw new IllegalStateException("Nivel sin id");
            }
            if (level.testMin() < 0) {
                throw new IllegalStateException("test_min invalido en nivel " + level.id());
            }
            if (level.testMax() != null && level.testMax() < level.testMin()) {
                throw new IllegalStateException("test_max menor que test_min en nivel " + level.id());
            }
            if (level.workouts() == null || level.workouts().isEmpty()) {
                throw new IllegalStateException("Nivel sin sesiones: " + level.id());
            }
            if (!levelIds.add(level.id())) {
                throw new IllegalStateException("Nivel duplicado: " + level.id());
            }
            for (Workout workout : level.workouts()) {
                if (workout.id() == null || workout.id().isBlank()) {
                    throw new IllegalStateException("Sesion sin id en nivel " + level.id());
                }
                if (!workoutIds.add(workout.id())) {
                    throw new IllegalStateException("Sesion duplicada: " + workout.id());
                }
                if (workout.sets() == null || workout.sets().isEmpty()) {
                    throw new IllegalStateException("Sesion sin series: " + workout.id());
                }
                List<Integer> setNumbers = new ArrayList<>();
                for (ProgramSet set : workout.sets()) {
                    if (!setNumbers.add(set.n())) {
                        throw new IllegalStateException("Serie duplicada en " + workout.id() + ": " + set.n());
                    }
                    if (!set.isFixed() && !set.isAmrap()) {
                        throw new IllegalStateException("Tipo de serie invalido en " + workout.id() + ": " + set.type());
                    }
                    if (set.isFixed() && set.reps() == null) {
                        throw new IllegalStateException("Serie fija sin reps en " + workout.id() + ": " + set.n());
                    }
                    if (set.isAmrap() && set.minReps() == null) {
                        throw new IllegalStateException("Serie amrap sin min_reps en " + workout.id() + ": " + set.n());
                    }
                }
            }
        }
    }
}
