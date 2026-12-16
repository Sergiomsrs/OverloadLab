package org.mendez.mr.overloadlabapi.program;

import org.mendez.mr.overloadlabapi.program.model.Level;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/program")
public class ProgramController {

    private final ProgramCatalog program;

    public ProgramController(ProgramCatalog program) {
        this.program = program;
    }

    @GetMapping("/levels")
    public List<Level> levels() {
        return program.getLevels();
    }

    @GetMapping("/levels/{levelId}")
    public Level level(@PathVariable String levelId) {
        return program.getLevel(levelId);
    }
}
