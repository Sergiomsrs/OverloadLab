package org.mendez.mr.overloadlabapi.config;

import org.mendez.mr.overloadlabapi.user.AppUser;
import org.mendez.mr.overloadlabapi.user.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Clock;
import java.util.List;

@Configuration
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true")
public class DevDataSeeder {

    @Bean
    CommandLineRunner seedUsers(UserRepository users, PasswordEncoder passwordEncoder, Clock clock) {
        return args -> {
            List<SeedUser> seeds = List.of(
                    new SeedUser("demo@overloadlab.test", "Password123!"),
                    new SeedUser("demo2@overloadlab.test", "Password123!")
            );
            for (SeedUser seed : seeds) {
                if (users.existsByEmailIgnoreCase(seed.email())) {
                    continue;
                }
                users.save(new AppUser(seed.email(), passwordEncoder.encode(seed.password()), clock.instant()));
            }
        };
    }

    private record SeedUser(String email, String password) {
    }
}
