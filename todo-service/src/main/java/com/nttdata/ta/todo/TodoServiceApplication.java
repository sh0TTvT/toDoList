package com.nttdata.ta.todo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.cloud.openfeign.EnableFeignClients;

@SpringBootApplication
@EnableDiscoveryClient
@EnableFeignClients
@EntityScan("com.nttdata.ta.common.entity")
public class TodoServiceApplication {
    
    public static void main(String[] args) {
        SpringApplication.run(TodoServiceApplication.class, args);
    }
} 