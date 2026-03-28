package com.adoptipet.service.dto;

import lombok.Data;

import java.util.UUID;

@Data
public class MediaFileDto {
    private UUID id;
    private String fileName;
    private String contentType;
    private String url;
}
