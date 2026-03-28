package com.adoptipet.service;
import com.adoptipet.entity.Role;
import com.adoptipet.repository.RoleRepository;
import com.adoptipet.service.dto.RoleRequestDto;
import com.adoptipet.service.dto.RoleResponseDto;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class RoleService {
    private final RoleRepository roleRepository;

    public RoleService(RoleRepository roleRepository) {
        this.roleRepository = roleRepository;
    }

    public RoleResponseDto createRole(RoleRequestDto dto) {
        Role role = new Role();
        role.setName(dto.getName());
        role.setDescription(dto.getDescription());
        Role saved = roleRepository.save(role);

        return mapToResponseDto(saved);
    }

    public List<RoleResponseDto> getAllRoles() {
        return roleRepository.findAll()
                .stream()
                .map(this::mapToResponseDto)
                .collect(Collectors.toList());
    }

    private RoleResponseDto mapToResponseDto(Role role) {
        RoleResponseDto dto = new RoleResponseDto();
        dto.setId(role.getId());
        dto.setName(role.getName());
        dto.setDescription(role.getDescription());
        dto.setCreatedDate(role.getCreationTime());
        return dto;
    }
}
