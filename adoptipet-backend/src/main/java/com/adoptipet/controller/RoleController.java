package com.adoptipet.controller;
import com.adoptipet.service.RoleService;
import com.adoptipet.service.dto.RoleRequestDto;
import com.adoptipet.service.dto.RoleResponseDto;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/roles")
@SecurityRequirement(name = "bearerAuth")
public class RoleController {
    private final RoleService roleService;

    public RoleController(RoleService roleService) {
        this.roleService = roleService;
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/create")
    public RoleResponseDto create(@RequestBody RoleRequestDto dto) {
        return roleService.createRole(dto);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/getAll")
    public List<RoleResponseDto> getAll() {
        return roleService.getAllRoles();
    }
}
