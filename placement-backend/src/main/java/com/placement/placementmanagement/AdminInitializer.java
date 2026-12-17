
package com.placement.placementmanagement;

import com.placement.placementmanagement.entity.User;
import com.placement.placementmanagement.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

@Configuration
public class AdminInitializer {

    @Bean
    CommandLineRunner createDefaultAdmin(
            UserRepository userRepository) {

        return args -> {

            String adminEmail = "admin@placetrack.com";

            if (!userRepository.existsByEmail(adminEmail)) {

                BCryptPasswordEncoder encoder =
                        new BCryptPasswordEncoder();

                User admin = new User();

                admin.setName("Placement Admin");
                admin.setEmail(adminEmail);
                admin.setPassword(
                        encoder.encode("ChangeThisAdmin@123")
                );
                admin.setRole(User.Role.ADMIN);

                userRepository.save(admin);

                System.out.println(
                        "Default ADMIN account created successfully!"
                );
            } else {
                System.out.println(
                        "ADMIN account already exists."
                );
            }
        };
    }
}

