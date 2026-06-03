package com.thinktube.thinktube_backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@EnableAsync
@SpringBootApplication
public class ThinktubeBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(ThinktubeBackendApplication.class, args);
	}

}
