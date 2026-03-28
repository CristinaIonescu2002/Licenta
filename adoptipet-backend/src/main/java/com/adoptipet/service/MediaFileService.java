package com.adoptipet.service;

import com.adoptipet.entity.MediaFile;
import com.adoptipet.entity.Pet;
import com.adoptipet.entity.User;
import com.adoptipet.repository.MediaFileRepository;
import com.adoptipet.repository.PetRepository;
import com.adoptipet.service.dto.MediaFileDto;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MediaFileService {
    private final MediaFileRepository mediaFileRepository;
    private final MediaFileMapper mediaFileMapper;
    private final S3Service s3Service;
    private final UserService userService;
    private final PetRepository petRepository;

    public List<MediaFileDto> getMediaForPet(UUID petId) {
        return mediaFileRepository.findAllByPetId(petId).stream()
                .map(mediaFileMapper::toDto)
                .collect(Collectors.toList());
    }

    public void deleteMedia(UUID mediaId, String currentUsername) {
        MediaFile media = mediaFileRepository.findByIdWithPetAndUser(mediaId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Fișierul nu a fost găsit."));

        User user = userService.getUserByUsername(currentUsername);

        if (!isOwnerOrAdmin(user, media.getPet().getUser().getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Nu ai voie să ștergi acest fișier.");
        }

        Pet pet = media.getPet();
        pet.setUpdatedTime(LocalDateTime.now());
        petRepository.save(pet);

        s3Service.deleteFile(media.getS3Key());
        mediaFileRepository.delete(media);

    }

    public void deleteProfileMedia(UUID mediaId, String currentUsername) {
        MediaFile media = mediaFileRepository.findByIdWithPetAndUser(mediaId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Fișierul nu a fost găsit."));

        User user = userService.getUserByUsername(currentUsername);

        if (!isOwnerOrAdmin(user, media.getPet().getUser().getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Nu ai voie să ștergi acest fișier.");
        }

        Pet pet = media.getPet();
        pet.setProfileImage(null);
        media.setPet(null);

        pet.setUpdatedTime(LocalDateTime.now());
        petRepository.save(pet);
        s3Service.deleteFile(media.getS3Key());
        mediaFileRepository.delete(media);
    }

    private boolean isOwnerOrAdmin(User user, UUID ownerId) {
        return user.getRole().getName().equals("ADMIN") || user.getId().equals(ownerId);
    }

    private MediaFileDto toDto(MediaFile media) {
        MediaFileDto dto = new MediaFileDto();
        dto.setId(media.getId());
        dto.setFileName(media.getFileName());
        dto.setContentType(media.getContentType());
        dto.setUrl(media.getUrl());
        return dto;
    }
}
