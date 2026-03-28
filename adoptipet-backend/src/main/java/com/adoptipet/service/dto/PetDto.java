package com.adoptipet.service.dto;

import com.adoptipet.entity.MediaFile;
import com.adoptipet.entity.Shelter;
import com.adoptipet.entity.User;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.GenericGenerator;

import java.util.List;
import java.util.Set;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PetDto {
    private UUID id;
    private String name;
    private String description;
    private String behavior;
    private String medicalHistory;
    private String compatibility;
    private String age;
    private boolean isAdopted;
    private User user;
    private List<MediaFileDto> mediaFiles;
    private MediaFile profileImage;
}
