package com.dazu.hydro;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@EnableScheduling
@SpringBootApplication
public class HydroApplication {

    public static void main(String[] args) {
        SpringApplication.run(HydroApplication.class, args);
    }
}
