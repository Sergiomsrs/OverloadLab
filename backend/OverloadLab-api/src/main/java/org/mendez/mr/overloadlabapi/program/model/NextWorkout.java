package org.mendez.mr.overloadlabapi.program.model;

public record NextWorkout(Kind kind, String levelId, String workoutId) {

    public enum Kind {
        WORKOUT,
        LEVEL,
        MAINTENANCE
    }

    public static NextWorkout workout(String levelId, String workoutId) {
        return new NextWorkout(Kind.WORKOUT, levelId, workoutId);
    }

    public static NextWorkout level(String levelId) {
        return new NextWorkout(Kind.LEVEL, levelId, null);
    }

    public static NextWorkout maintenance() {
        return new NextWorkout(Kind.MAINTENANCE, null, null);
    }
}
