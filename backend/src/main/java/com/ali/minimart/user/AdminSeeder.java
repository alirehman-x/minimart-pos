package com.ali.minimart.user;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminSeeder.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final String adminName;
    private final String adminPhone;
    private final String adminCnic;
    private final String adminPassword;

    public AdminSeeder(UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            @Value("${ADMIN_NAME}") String adminName,
            @Value("${ADMIN_PHONE}") String adminPhone,
            @Value("${ADMIN_CNIC}") String adminCnic,
            @Value("${ADMIN_PASSWORD}") String adminPassword) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminName = adminName;
        this.adminPhone = adminPhone;
        this.adminCnic = adminCnic;
        this.adminPassword = adminPassword;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (userRepository.count() > 0) {
            return;
        }

        if (!adminPhone.matches("[0-9]{12}")) {
            throw new IllegalStateException("ADMIN_PHONE must be exactly 12 digits");
        }
        if (!adminCnic.matches("[0-9]{13}")) {
            throw new IllegalStateException("ADMIN_CNIC must be exactly 13 digits");
        }
        if (adminPassword.length() < 8) {
            throw new IllegalStateException("ADMIN_PASSWORD must be at least 8 characters");
        }

        User admin = new User();
        admin.setName(adminName);
        admin.setPhone(adminPhone);
        admin.setCnic(adminCnic);
        admin.setRole(Role.ADMIN);
        admin.setPasswordHash(passwordEncoder.encode(adminPassword));

        userRepository.save(admin);
        log.info("Created initial ADMIN account for phone {}", adminPhone);
    }
}