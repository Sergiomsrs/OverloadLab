package org.mendez.mr.overloadlabapi.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;
import java.time.ZoneId;

@Configuration
public class AppConfig {

    public static final ZoneId APP_ZONE = ZoneId.of("Europe/Madrid");

    @Bean
    public ZoneId appZone() {
        return APP_ZONE;
    }

    @Bean
    public Clock clock() {
        return Clock.system(APP_ZONE);
    }
}
