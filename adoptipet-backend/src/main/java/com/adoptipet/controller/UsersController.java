package com.adoptipet.controller;
import com.adoptipet.entity.Role;
import com.adoptipet.entity.Shelter;
import com.adoptipet.entity.User;
import com.adoptipet.repository.RoleRepository;
import com.adoptipet.service.ShelterService;
import com.adoptipet.service.UserService;
import com.adoptipet.service.dto.ShelterCreateDto;
import com.adoptipet.service.dto.UserRequestDto;
import com.adoptipet.service.dto.UserResponseDto;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
@SecurityRequirement(name = "bearerAuth")
public class UsersController {
    private final UserService userService;
    private final RoleRepository roleRepository;
    private final ShelterService shelterService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public UsersController(UserService userService, RoleRepository roleRepository, ShelterService shelterService) {
        this.userService = userService;
        this.roleRepository = roleRepository;
        this.shelterService = shelterService;
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/create")
    public UserResponseDto createUser(@RequestBody UserRequestDto request) {
        Role role = roleRepository.findById(request.getRoleId())
                .orElseThrow(() -> new IllegalArgumentException("Rol invalid"));

        if (userService.existsByUsername(request.getUsername())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Username-ul există deja");
        }

        if (userService.existsByEmail(request.getEmail())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email-ul există deja");
        }

        if (request.isHasShelter() && role.getId() != 3) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Nu poate avea adăpost și să nu aibă rolul ADĂPOST");
        }

        User user = new User();
        user.setUsername(request.getUsername());
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setEmail(request.getEmail());
        user.setPassword(request.getPassword());
        user.setHasShelter(request.isHasShelter());
        user.setRole(role);

        User savedUser = userService.createUser(user);

        if (request.getShelterId() != null) {
            Shelter shelter = shelterService.getShelterById(request.getShelterId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Adăpostul nu a fost găsit"));

            savedUser.setShelter(shelter);
            userService.saveUser(savedUser);
        } else if (role.getId() == 3) {
            ShelterCreateDto dto = new ShelterCreateDto();
            dto.setNume("Adăpost generat automat");
            dto.setEmail(savedUser.getEmail());
            dto.setAdresa("Adresa implicită");
            dto.setTelefon("0000000000");
            dto.setDescriere("Adăpost creat automat de manager");

            Shelter shelter = shelterService.createShelter(dto, savedUser);
            savedUser.setShelter(shelter);
            userService.saveUser(savedUser);
        }

        UserResponseDto response = new UserResponseDto();
        response.setId(savedUser.getId());
        response.setUsername(savedUser.getUsername());
        response.setFirstName(savedUser.getFirstName());
        response.setLastName(savedUser.getLastName());
        response.setEmail(savedUser.getEmail());
        response.setHasShelter(savedUser.isHasShelter());
        response.setCreationTime(savedUser.getCreationTime());
        response.setRoleName(savedUser.getRole().getName());

        return response;
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/getAll")
    public List<UserResponseDto> getAllUsers() {
        return userService.getAllUsers().stream().map(this::buildUserDto).collect(Collectors.toList());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/get/{id}")
    public UserResponseDto getUserById(@PathVariable UUID id) {
        return buildUserDto(userService.getUserById(id));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/delete/{id}")
    public void deleteUser(@PathVariable UUID id) {
        userService.deleteUser(id);
    }

    private UserResponseDto buildUserDto(User user) {
        UserResponseDto dto = new UserResponseDto();
        dto.setId(user.getId());
        dto.setUsername(user.getUsername());
        dto.setFirstName(user.getFirstName());
        dto.setLastName(user.getLastName());
        dto.setEmail(user.getEmail());
        dto.setHasShelter(user.isHasShelter());
        dto.setShelterId(user.getShelter() != null ? user.getShelter().getId() : null);
        dto.setShelterName(user.getShelter() != null ? user.getShelter().getName() : null);
        dto.setCreationTime(user.getCreationTime());
        dto.setRoleId(user.getRole().getId());
        dto.setRoleName(user.getRole().getName());
        return dto;
    }

}
