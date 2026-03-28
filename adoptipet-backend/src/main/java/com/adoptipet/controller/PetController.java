package com.adoptipet.controller;

import com.adoptipet.config.security.CustomUserDetails;
import com.adoptipet.entity.User;
import com.adoptipet.service.PetService;
import com.adoptipet.service.UserService;
import com.adoptipet.service.dto.PetCreateDto;
import com.adoptipet.service.dto.PetDto;
import com.adoptipet.service.dto.PetResponseDto;
import com.adoptipet.service.dto.PetUpdateDto;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.RequestBody;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/pets")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class PetController {
    private final PetService petService;

    @PostMapping("/create")
    public ResponseEntity<PetResponseDto> createPet(@RequestBody PetCreateDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(petService.createPet(dto, dto.getUserId()));
    }

    @PostMapping("/create-own-pet")
    public ResponseEntity<PetResponseDto> createOwnPet(@RequestBody PetCreateDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(petService.createOwnPetForLoggedUser(dto));
    }

    @GetMapping("/getAll")
    public ResponseEntity<List<PetResponseDto>> getAllPets() {
        return ResponseEntity.ok(petService.getAllPetsDto());
    }

    @GetMapping("/get/{id}")
    public ResponseEntity<PetDto> getPetById(@PathVariable UUID id) {
        return ResponseEntity.status(HttpStatus.ACCEPTED).body(petService.getPetById(id));
    }

    @PutMapping("/update/{id}")
    public ResponseEntity<PetResponseDto> updatePet(@PathVariable UUID id, @RequestBody PetUpdateDto dto) {
        return ResponseEntity.ok(petService.updatePetForLoggedUser(id, dto));
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<Void> deletePet(@PathVariable UUID id) {
        petService.deletePet(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<PetResponseDto>> getPetsByUserId(@PathVariable UUID userId) {
        return ResponseEntity.ok(petService.getPetsByUserId(userId));
    }
}
