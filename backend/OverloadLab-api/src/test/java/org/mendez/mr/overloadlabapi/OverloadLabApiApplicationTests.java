package org.mendez.mr.overloadlabapi;

import org.junit.jupiter.api.Test;
import org.mendez.mr.overloadlabapi.auth.AuthService;
import org.mendez.mr.overloadlabapi.auth.dto.LoginRequest;
import org.mendez.mr.overloadlabapi.auth.dto.RegisterRequest;
import org.mendez.mr.overloadlabapi.common.exception.ConflictException;
import org.mendez.mr.overloadlabapi.config.ProgressionProperties;
import org.mendez.mr.overloadlabapi.training.TrainingService;
import org.mendez.mr.overloadlabapi.training.dto.SessionRequest;
import org.mendez.mr.overloadlabapi.training.dto.SetRequest;
import org.mendez.mr.overloadlabapi.training.dto.TestRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest
@ActiveProfiles("test")
class OverloadLabApiApplicationTests {

    @Autowired
    private AuthService authService;

    @Autowired
    private TrainingService trainingService;

    @Autowired
    private ProgressionProperties progressionProperties;

    private static final LocalDate MONDAY = LocalDate.of(2026, 1, 5);
    private static final LocalDate WEDNESDAY = MONDAY.plusDays(2);

    @Test
    void registerLoginAndCompleteAWorkout() {
        String email = "user-" + UUID.randomUUID() + "@example.com";
        UUID userId = authService.register(new RegisterRequest(email, "password123")).user().id();

        var login = authService.login(new LoginRequest(email, "password123"));
        assertNotNull(login.token());

        var test = trainingService.registerTest(userId, new TestRequest(0, MONDAY));
        assertEquals("lt5", test.assignedLevelId());
        assertEquals("lt5-D1", trainingService.getState(userId).workoutId());
        assertTrue(test.state().canTrainBeforeAvailableFrom());

        var session = trainingService.saveSession(userId, new SessionRequest(
                "lt5-D1",
                MONDAY,
                List.of(
                        new SetRequest(1, 2),
                        new SetRequest(2, 3),
                        new SetRequest(3, 2),
                        new SetRequest(4, 2),
                        new SetRequest(5, 3)
                )));
        assertTrue(session.passed());
        assertEquals("lt5-D2", session.state().workoutId());

        var history = trainingService.history(userId, 0, 10);
        assertEquals(2, history.totalElements());
        assertEquals("session", history.content().getFirst().kind());
    }

    @Test
    void incompleteSessionIsStoredAsFailedAndRepeats() {
        UUID userId = registerUser();
        trainingService.registerTest(userId, new TestRequest(0, MONDAY));

        var session = trainingService.saveSession(userId, new SessionRequest(
                "lt5-D1",
                MONDAY,
                List.of(
                        new SetRequest(1, 2),
                        new SetRequest(2, 2)
                )));
        assertFalse(session.passed());
        assertEquals("lt5-D1", session.state().workoutId());
        assertEquals(WEDNESDAY, session.state().availableFrom());
    }

    @Test
    void rejectsWorkoutThatIsNotTheCurrentOne() {
        UUID userId = registerUser();
        trainingService.registerTest(userId, new TestRequest(0, MONDAY));

        assertThrows(ConflictException.class, () -> trainingService.saveSession(userId, new SessionRequest(
                "lt5-D2",
                MONDAY,
                List.of(new SetRequest(1, 2))
        )));
    }

    @Test
    void rejectsFutureDates() {
        UUID userId = registerUser();
        LocalDate future = LocalDate.now().plusDays(2);

        assertThrows(IllegalArgumentException.class, () -> trainingService.registerTest(userId, new TestRequest(0, future)));
    }

    @Test
    void rejectsTrainingBeforeAvailableWhenPolicyDisabled() {
        UUID userId = registerUser();
        trainingService.registerTest(userId, new TestRequest(0, MONDAY));
        trainingService.saveSession(userId, new SessionRequest("lt5-D1", MONDAY, List.of(new SetRequest(1, 1))));

        if (!progressionProperties.allowTrainBeforeAvailableFrom()) {
            assertThrows(ConflictException.class, () -> trainingService.saveSession(userId, new SessionRequest(
                    "lt5-D1",
                    MONDAY.plusDays(1),
                    List.of(new SetRequest(1, 2))
            )));
        }
    }

    private UUID registerUser() {
        String email = "user-" + UUID.randomUUID() + "@example.com";
        return authService.register(new RegisterRequest(email, "password123")).user().id();
    }
}
