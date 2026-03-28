package com.adoptipet.controller;

import com.adoptipet.service.MediaFileService;
import com.adoptipet.service.dto.MediaFileDto;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api")
public class MediaFileController {

    private final MediaFileService mediaFileService;

    public MediaFileController(MediaFileService mediaFileService) {
        this.mediaFileService = mediaFileService;
    }

    @GetMapping("/pets/{petId}/media")
    public ResponseEntity<List<MediaFileDto>> getMediaForPet(@PathVariable UUID petId) {
        return ResponseEntity.ok(mediaFileService.getMediaForPet(petId));
    }

    @DeleteMapping("/media/{id}")
    public ResponseEntity<Void> deleteMedia(@PathVariable UUID id) {
        String username = getCurrentUsername();
        mediaFileService.deleteMedia(id, username);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/media/profile/{id}")
    public ResponseEntity<Void> deleteProfileMedia(@PathVariable UUID id) {
        String username = getCurrentUsername();
        mediaFileService.deleteProfileMedia(id, username);
        return ResponseEntity.noContent().build();
    }

    private String getCurrentUsername() {
        UserDetails userDetails = (UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userDetails.getUsername();
    }
}
