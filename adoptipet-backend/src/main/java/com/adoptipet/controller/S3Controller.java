package com.adoptipet.controller;

import com.adoptipet.entity.MediaFile;
import com.adoptipet.entity.Pet;
import com.adoptipet.entity.User;
import com.adoptipet.repository.MediaFileRepository;
import com.adoptipet.repository.PetRepository;
import com.adoptipet.service.S3Service;
import com.adoptipet.service.UserService;
import com.adoptipet.service.dto.MediaFileDto;
import com.adoptipet.service.MediaFileMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.UUID;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/s3")
public class S3Controller {

    private final S3Service s3Service;
    private final UserService userService;
    private final PetRepository petRepository;
    private final MediaFileRepository mediaFileRepository;
    private final MediaFileMapper mediaFileMapper;

    @PostMapping("/upload/{petId}")
    public ResponseEntity<MediaFileDto> uploadForPet(
            @PathVariable UUID petId,
            @RequestParam("file") MultipartFile file) {
        try {
            Pet pet = petRepository.findById(petId)
                    .orElseThrow(() -> new RuntimeException("Animalul nu a fost găsit."));

            var authentication = SecurityContextHolder.getContext().getAuthentication();
            UserDetails userDetails = (UserDetails) authentication.getPrincipal();
            String username = userDetails.getUsername();

            User user = userService.getUserByUsername(username);

            if (!"ADMIN".equals(user.getRole().getName())
                    && !pet.getUser().getId().equals(user.getId())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Nu adăuga fișiere pe un animal care nu e al tău.");
            }

            String key = "pets/" + petId + "/" + UUID.randomUUID() + "-" + file.getOriginalFilename();
            s3Service.uploadFile(key, file);
            String url = "https://adoptipet-bucket-cristina.s3.eu-north-1.amazonaws.com/" + key;

            MediaFile media = MediaFile.builder()
                    .pet(pet)
                    .fileName(file.getOriginalFilename())
                    .s3Key(key)
                    .url(url)
                    .contentType(file.getContentType())
                    .build();

            media = mediaFileRepository.save(media);
            pet.setUpdatedTime(LocalDateTime.now());
            petRepository.save(pet);
            return ResponseEntity.ok(mediaFileMapper.toDto(media));

        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Eroare la uploadul fisierului media.");
        }
    }

    @PostMapping("/upload/profile/{petId}")
    public ResponseEntity<MediaFileDto> uploadProfileForPet(
            @PathVariable UUID petId,
            @RequestParam("file") MultipartFile file) {
        try {
            Pet pet = petRepository.findById(petId)
                    .orElseThrow(() -> new RuntimeException("Animalul nu a fost găsit."));

            var authentication = SecurityContextHolder.getContext().getAuthentication();
            UserDetails userDetails = (UserDetails) authentication.getPrincipal();
            String username = userDetails.getUsername();

            User user = userService.getUserByUsername(username);

            if (!"ADMIN".equals(user.getRole().getName())
                    && !pet.getUser().getId().equals(user.getId())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Nu adăuga imagine de profil pe un animal care nu e al tău.");
            }

            String key = "pets/" + petId + "/" + UUID.randomUUID() + "-" + file.getOriginalFilename();
            s3Service.uploadFile(key, file);
            String url = "https://adoptipet-bucket-cristina.s3.eu-north-1.amazonaws.com/" + key;

            MediaFile media = MediaFile.builder()
                    .pet(pet)
                    .fileName(file.getOriginalFilename())
                    .s3Key(key)
                    .url(url)
                    .contentType(file.getContentType())
                    .build();

            media = mediaFileRepository.save(media);

            pet.setProfileImage(media);
            pet.setUpdatedTime(LocalDateTime.now());
            petRepository.save(pet);

            return ResponseEntity.ok(mediaFileMapper.toDto(media));

        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Eroare la uploadul imaginii.");
        }
    }
}
