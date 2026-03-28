package com.adoptipet.service;

import com.adoptipet.config.security.CustomUserDetails;
import com.adoptipet.entity.MediaFile;
import com.adoptipet.entity.Pet;
import com.adoptipet.entity.User;
import com.adoptipet.repository.MediaFileRepository;
import com.adoptipet.repository.PetRepository;
import com.adoptipet.service.dto.*;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PetService {
    private final PetRepository petRepository;
    private final UserService userService;
    private final MediaFileRepository mediaFileRepository;
    private final MediaFileMapper mediaFileMapper;
    private final S3Service s3Service;
    private final DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd.MM.yyyy HH:mm").withZone(ZoneId.of("Europe/Bucharest"));

    public PetResponseDto createPet(PetCreateDto dto, UUID idUser) {
        if (!isManager(idUser) && !userOwnsId(dto.getUserId(), idUser)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Nu poți crea animale pentru alt utilizator.");
        }

        User user = userService.getUserById(dto.getUserId());

        Pet pet = Pet.builder()
                .name(dto.getName())
                .description(dto.getDescription())
                .behavior(dto.getBehavior())
                .medicalHistory(dto.getMedicalHistory())
                .compatibility(dto.getCompatibility())
                .age(dto.getAge())
                .isAdopted(dto.getIsAdopted())
                .user(user)
                .profileImage(null)
                .build();

        petRepository.save(pet);
        return mapToDto(pet);
    }

    public PetResponseDto createOwnPet(PetCreateDto dto, UUID idUser) {
        User user = userService.getUserById(idUser);

        Pet pet = Pet.builder()
                .name(dto.getName())
                .description(dto.getDescription())
                .behavior(dto.getBehavior())
                .medicalHistory(dto.getMedicalHistory())
                .compatibility(dto.getCompatibility())
                .age(dto.getAge())
                .isAdopted(dto.getIsAdopted())
                .user(user)
                .profileImage(null)
                .build();

        petRepository.save(pet);
        return mapToDto(pet);
    }

    @Transactional(readOnly = true)
    public List<PetResponseDto> getAllPetsDto() {
        List<Pet> pets = petRepository.findAll();
        return pets.stream().map(this::mapToDto).toList();
    }

    private PetResponseDto mapToDto(Pet pet) {
        User user = pet.getUser();
        String username = user.getUsername();
        String shelterName = user.getShelter() != null ? user.getShelter().getName() : null;

        List<MediaFileDto> mediaDtos = mediaFileRepository.findAllByPetId(pet.getId())
                .stream()
                .map(mediaFileMapper::toDto)
                .toList();

        return PetResponseDto.builder()
                .id(pet.getId())
                .name(pet.getName())
                .description(pet.getDescription())
                .age(pet.getAge())
                .isAdopted(pet.isAdopted())
                .username(username)
                .shelterName(shelterName)
                .mediaFiles(mediaDtos)
                .profileImage(pet.getProfileImage())
                .creationTime(formatter.format(pet.getCreationTime().atZone(ZoneOffset.UTC)))
                .updatedTime(formatter.format(pet.getUpdatedTime().atZone(ZoneOffset.UTC)))
                .build();
    }

    public PetDto getPetById(UUID id) {
        Pet pet = petRepository.findByIdWithUserAndMedia(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Animalul nu există."));

        List<MediaFileDto> mediaDtos = mediaFileRepository.findAllByPetId(pet.getId())
                .stream()
                .map(mediaFileMapper::toDto)
                .toList();

        return PetDto.builder()
                .id(pet.getId())
                .name(pet.getName())
                .description(pet.getDescription())
                .behavior(pet.getBehavior())
                .medicalHistory(pet.getMedicalHistory())
                .compatibility(pet.getCompatibility())
                .age(pet.getAge())
                .isAdopted(pet.isAdopted())
                .user(pet.getUser())
                .mediaFiles(mediaDtos)
                .profileImage(pet.getProfileImage())
                .build();
    }

    public List<PetResponseDto> getPetsByUserId(UUID userId) {
        List<Pet> pets = petRepository.findAllByUserIdWithUser(userId);
        if (pets.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Userul nu are animale de companie adăugate.");
        }
        return pets.stream().map(this::mapToDto).toList();
    }

    public PetResponseDto updatePet(UUID id, PetUpdateDto dto, User loggedUser) {
        Pet pet = getExistingPet(id);

        if (!"ADMIN".equals(loggedUser.getRole().getName())
                && !pet.getUser().getId().equals(loggedUser.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Nu poți modifica acest animal.");
        }

        pet.setName(dto.getNume());
        pet.setDescription(dto.getDescriere());
        pet.setBehavior(dto.getBehavior());
        pet.setMedicalHistory(dto.getMedicalHistory());
        pet.setCompatibility(dto.getCompatibility());
        pet.setAge(dto.getAge());
        pet.setAdopted(dto.getIsAdopted());
        pet.setUpdatedTime(LocalDateTime.now());
        petRepository.save(pet);

        System.out.println("Pet modificat cu succes!");

        return mapToDto(pet);
    }

    public void deletePet(UUID id) {
        Pet pet = getExistingPet(id);
        var authentication = SecurityContextHolder.getContext().getAuthentication();
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();

        String username = userDetails.getUsername();
        User user = userService.getUserByUsername(username);

        if (!"ADMIN".equals(user.getRole().getName())
                && !pet.getUser().getId().equals(user.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Nu poți șterge acest animal.");
        }

        pet.setProfileImage(null);
        if (pet.getMediaFiles() != null && !pet.getMediaFiles().isEmpty()) {
            for (MediaFile mediaFile : pet.getMediaFiles()) {
                s3Service.deleteFile(mediaFile.getS3Key());
            }
        }

        petRepository.delete(pet);
        System.out.println("Pet șters cu succes!");
    }

    private Pet getExistingPet(UUID id) {
        return petRepository.findByIdWithUserAndMedia(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Animalul cu ID-ul dat nu există."));
    }

    private boolean isManager(UUID idUser) {
        User user = userService.getUserById(idUser);
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilizatorul nu a fost găsit.");
        }

        return user.getRole().getName().equals("ROLE_MANAGER");
    }


    private boolean userOwnsId(UUID userId, UUID useriId) {
        return userService.getUserById(useriId).getId().equals(userId);
    }

    public PetResponseDto createOwnPetForLoggedUser(PetCreateDto dto) {
        UUID userId = getAuthenticatedUserId();
        return createOwnPet(dto, userId);
    }

    public PetResponseDto updatePetForLoggedUser(UUID id, PetUpdateDto dto) {
        User loggedUser = getAuthenticatedUser();
        return updatePet(id, dto, loggedUser);
    }

    private UUID getAuthenticatedUserId() {
        var authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Neautentificat");
        }

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        return userDetails.getId();
    }

    private User getAuthenticatedUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userService.getUserByUsername(username);
    }

}
