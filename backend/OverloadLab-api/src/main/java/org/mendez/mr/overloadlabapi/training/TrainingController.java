package org.mendez.mr.overloadlabapi.training;

import jakarta.validation.Valid;
import org.mendez.mr.overloadlabapi.common.SecurityUtils;
import org.mendez.mr.overloadlabapi.training.dto.HistoryItem;
import org.mendez.mr.overloadlabapi.training.dto.PageResponse;
import org.mendez.mr.overloadlabapi.training.dto.SessionRequest;
import org.mendez.mr.overloadlabapi.training.dto.SessionResponse;
import org.mendez.mr.overloadlabapi.training.dto.StateResponse;
import org.mendez.mr.overloadlabapi.training.dto.TestRequest;
import org.mendez.mr.overloadlabapi.training.dto.TestResponse;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/me")
public class TrainingController {

    private final TrainingService trainingService;

    public TrainingController(TrainingService trainingService) {
        this.trainingService = trainingService;
    }

    @GetMapping("/state")
    public StateResponse state(Authentication authentication) {
        return trainingService.getState(SecurityUtils.userId(authentication));
    }

    @PostMapping("/test")
    @ResponseStatus(HttpStatus.CREATED)
    public TestResponse registerTest(Authentication authentication, @Valid @RequestBody TestRequest request) {
        return trainingService.registerTest(SecurityUtils.userId(authentication), request);
    }

    @PostMapping("/sessions")
    @ResponseStatus(HttpStatus.CREATED)
    public SessionResponse saveSession(Authentication authentication, @Valid @RequestBody SessionRequest request) {
        return trainingService.saveSession(SecurityUtils.userId(authentication), request);
    }

    @GetMapping("/history")
    public PageResponse<HistoryItem> history(Authentication authentication,
                                             @RequestParam(defaultValue = "0") int page,
                                             @RequestParam(defaultValue = "20") int size) {
        return trainingService.history(SecurityUtils.userId(authentication), page, size);
    }
}
