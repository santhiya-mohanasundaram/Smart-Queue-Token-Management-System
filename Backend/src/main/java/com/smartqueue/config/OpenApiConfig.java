package com.smartqueue.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    private static final String BEARER_SCHEME = "bearerAuth";

    @Bean
    public OpenAPI smartQueueOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Smart Queue & Token Management System API")
                        .version("1.0.0")
                        .description("Hospital Edition REST API for patient registration, "
                                + "concurrency-safe token generation, live queue management, "
                                + "department/doctor/counter/staff administration, and waiting-time analytics.")
                        .contact(new Contact()
                                .name("Smart Queue Engineering Team")))
                .addSecurityItem(new SecurityRequirement().addList(BEARER_SCHEME))
                .components(new Components()
                        .addSecuritySchemes(BEARER_SCHEME, new SecurityScheme()
                                .name(BEARER_SCHEME)
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")));
    }
}
