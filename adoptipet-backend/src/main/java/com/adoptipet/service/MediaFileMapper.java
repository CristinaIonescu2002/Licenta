package com.adoptipet.service;

import com.adoptipet.entity.MediaFile;
import com.adoptipet.service.dto.MediaFileDto;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;

@Component
public class MediaFileMapper {
    public MediaFileDto toDto(MediaFile media) {
        MediaFileDto dto = new MediaFileDto();
        dto.setId(media.getId());
        dto.setFileName(media.getFileName());
        dto.setContentType(media.getContentType());
        dto.setUrl(media.getUrl());
        return dto;
    }
}
