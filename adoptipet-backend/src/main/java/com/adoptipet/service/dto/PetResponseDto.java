package com.adoptipet.service.dto;

import com.adoptipet.entity.MediaFile;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Data
@Builder
public class PetResponseDto {
    private UUID id;
    private String name;
    private String description;
    private String behavior;
    private String medicalHistory;
    private String compatibility;
    private String age;
    private boolean isAdopted;
    private String username;
    private String shelterName;
    private List<MediaFileDto> mediaFiles;
    private MediaFile profileImage;
    private String creationTime;
    private String updatedTime;
}
