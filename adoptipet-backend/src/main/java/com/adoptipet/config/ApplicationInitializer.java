package com.adoptipet.config;

import com.adoptipet.entity.Role;
import com.adoptipet.entity.Shelter;
import com.adoptipet.entity.User;
import com.adoptipet.repository.RoleRepository;
import com.adoptipet.repository.ShelterRepository;
import com.adoptipet.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class ApplicationInitializer implements CommandLineRunner {
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final ShelterRepository shelterRepository;

    public ApplicationInitializer(UserRepository userRepository,
                                  RoleRepository roleRepository,
                                  PasswordEncoder passwordEncoder,
                                  ShelterRepository shelterRepository) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.shelterRepository = shelterRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        // Admin
        if (userRepository.findUserByUsername("admin").isEmpty()) {
            User admin = new User();
            admin.setUsername("admin");
            admin.setFirstName("Admin");
            admin.setLastName("User");
            admin.setEmail("admin@admin.com");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setHasShelter(false);
            admin.setRole(roleRepository.findByName("ADMIN")
                    .orElseThrow(() -> new RuntimeException("Role not found")));
            userRepository.save(admin);
            System.out.println("Admin user creat cu succes.");
        }

        // Adapost
        if (userRepository.findUserByUsername("adapost1").isEmpty()) {
            Role adapostRole = roleRepository.findByName("ADAPOST")
                    .orElseThrow(() -> new RuntimeException("Role ADAPOST not found"));

            User shelterUser = new User();
            shelterUser.setUsername("adapost1");
            shelterUser.setFirstName("Ion");
            shelterUser.setLastName("Adapost");
            shelterUser.setEmail("adapost1@example.com");
            shelterUser.setPassword(passwordEncoder.encode("adapost123"));
            shelterUser.setHasShelter(true);
            shelterUser.setRole(adapostRole);

            // Salvează userul mai întâi pentru a avea UUID
            User savedUser = userRepository.save(shelterUser);

            // Creează shelterul legat
            Shelter shelter = new Shelter();
            shelter.setName("Adapost Fluffy");
            shelter.setAddress("Str. Animalelor 99");
            shelter.setTelephone("0722123456");
            shelter.setEmail("contact@fluffy.ro");
            shelter.setDescription("Adapost dedicat salvarii animalelor din oras.");
            shelter.setUser(savedUser);

            shelterRepository.save(shelter);
            System.out.println("User cu adapost creat cu succes.");
        }
    }
}
