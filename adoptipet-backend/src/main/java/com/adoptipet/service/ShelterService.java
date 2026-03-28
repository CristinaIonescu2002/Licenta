package com.adoptipet.service;

import com.adoptipet.entity.Shelter;
import com.adoptipet.entity.User;
import com.adoptipet.repository.ShelterRepository;
import com.adoptipet.repository.UserRepository;
import com.adoptipet.service.dto.ShelterCreateDto;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class ShelterService {
    private final ShelterRepository shelterRepository;
    private final UserRepository userRepository;

    public ShelterService(ShelterRepository shelterRepository, UserRepository userRepository) {
        this.shelterRepository = shelterRepository;
        this.userRepository = userRepository;
    }

    public Shelter createShelter(ShelterCreateDto dto, User user) {
        Shelter shelter = new Shelter();
        shelter.setName(dto.getNume());
        shelter.setAddress(dto.getAdresa());
        shelter.setTelephone(dto.getTelefon());
        shelter.setEmail(dto.getEmail());
        shelter.setDescription(dto.getDescriere());
        shelter.setUser(user);

        return shelterRepository.save(shelter);
    }

    public Optional<Shelter> getShelterByUserId(UUID userId) {
        return shelterRepository.findByUserId(userId);
    }

    public Optional<Shelter> getShelterById(UUID shelterId) {
        return shelterRepository.findById(shelterId);
    }

    public Shelter updateShelter(UUID shelterId, ShelterCreateDto dto) {
        Shelter shelter = shelterRepository.findById(shelterId)
                .orElseThrow(() -> new IllegalArgumentException("Adăpostul nu a fost găsit"));

        shelter.setName(dto.getNume());
        shelter.setAddress(dto.getAdresa());
        shelter.setTelephone(dto.getTelefon());
        shelter.setEmail(dto.getEmail());
        shelter.setDescription(dto.getDescriere());

        return shelterRepository.save(shelter);
    }

    public List<Shelter> getAllShelters() {
        return shelterRepository.findAll();
    }

    @Transactional
    public void deleteShelter(UUID shelterId) {
        Shelter shelter = shelterRepository.findById(shelterId)
                .orElseThrow(() -> new IllegalArgumentException("Adăpostul nu a fost găsit"));

        User user = shelter.getUser();
        if (user != null) {
            user.setShelter(null);
            user.setHasShelter(false);
            userRepository.save(user);
        }

        shelterRepository.delete(shelter);
    }

    public Shelter updateShelterByOwner(UUID shelterId, ShelterCreateDto dto, String username) {
        Shelter shelter = shelterRepository.findById(shelterId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Adăpostul nu a fost găsit"));

        User user = shelter.getUser();
        if (user == null || !user.getUsername().equals(username)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Nu ai permisiunea să modifici acest adăpost.");
        }

        shelter.setName(dto.getNume());
        shelter.setAddress(dto.getAdresa());
        shelter.setTelephone(dto.getTelefon());
        shelter.setEmail(dto.getEmail());
        shelter.setDescription(dto.getDescriere());

        return shelterRepository.save(shelter);
    }


}
