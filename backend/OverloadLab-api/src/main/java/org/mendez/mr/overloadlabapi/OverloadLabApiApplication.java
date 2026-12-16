package org.mendez.mr.overloadlabapi;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class OverloadLabApiApplication {

	public static void main(String[] args) {
		SpringApplication.run(OverloadLabApiApplication.class, args);
	}

}
