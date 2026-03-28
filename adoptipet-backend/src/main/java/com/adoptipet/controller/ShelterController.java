package com.adoptipet.controller;

import com.adoptipet.entity.Shelter;
import com.adoptipet.entity.User;
import com.adoptipet.repository.UserRepository;
import com.adoptipet.service.ShelterService;
import com.adoptipet.service.dto.ShelterCreateDto;
import jakarta.validation.Valid;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.RequestBody;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/shelters")
@SecurityRequirement(name = "bearerAuth")
public class ShelterController {

    private final UserRepository userRepository;
    private final ShelterService shelterService;

    public ShelterController(UserRepository userRepository, ShelterService shelterService) {
        this.userRepository = userRepository;
        this.shelterService = shelterService;
    }

    @PostMapping("/createShelter/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Shelter> createShelter(
            @RequestBody ShelterCreateDto dto,
            @PathVariable UUID userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + userId));

        Shelter shelter = shelterService.createShelter(dto, user);
        return new ResponseEntity<>(shelter, HttpStatus.CREATED);
    }

    @GetMapping("/by-user/{userId}")
    public ResponseEntity<?> getShelterByUser(@PathVariable UUID userId) {
        Optional<Shelter> shelter = shelterService.getShelterByUserId(userId);

        if (shelter.isPresent()) {
            return ResponseEntity.ok(shelter.get());
        } else {
            return ResponseEntity.ok("Utilizatorul nu are un adăpost asociat.");
        }
    }

    @GetMapping("/by-id/{shelterId}")
    public ResponseEntity<?> getShelterById(@PathVariable UUID shelterId) {
        Optional<Shelter> shelter = shelterService.getShelterById(shelterId);

        if (shelter.isPresent()) {
            return ResponseEntity.ok(shelter.get());
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Adăpostul nu a fost găsit.");
        }
    }

    @PutMapping("/update/{shelterId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Shelter> updateShelter(
            @PathVariable UUID shelterId,
            @Valid @RequestBody ShelterCreateDto dto) {

        Shelter updated = shelterService.updateShelter(shelterId, dto);
        return ResponseEntity.ok(updated);
    }

    @PutMapping("/updateByOwner/{shelterId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Shelter> updateShelterByOwner(
            @PathVariable UUID shelterId,
            @RequestBody ShelterCreateDto dto
    ) {
        var authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();

        Shelter updatedShelter = shelterService.updateShelterByOwner(shelterId, dto, username);
        return ResponseEntity.ok(updatedShelter);
    }

    @GetMapping("/all")
    public ResponseEntity<?> getAllShelters() {
        return ResponseEntity.ok(shelterService.getAllShelters());
    }

    @DeleteMapping("/delete/{shelterId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteShelter(@PathVariable UUID shelterId) {
        shelterService.deleteShelter(shelterId);
        return ResponseEntity.ok("Adăpost șters cu succes");
    }

}
