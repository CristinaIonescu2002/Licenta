package com.adoptipet.service;

import com.adoptipet.entity.MediaFile;
import com.adoptipet.entity.Pet;
import com.adoptipet.entity.Shelter;
import com.adoptipet.entity.User;
import com.adoptipet.repository.PetRepository;
import com.adoptipet.repository.ShelterRepository;
import com.adoptipet.repository.UserRepository;
import com.adoptipet.service.dto.UserUpdateDto;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@Service
public class UserService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final ShelterRepository shelterRepository;
    private final PetRepository petRepository;
    private final S3Service s3Service;

    public UserService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       ShelterRepository shelterRepository,
                       PetRepository petRepository,
                       S3Service s3Service) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.shelterRepository = shelterRepository;
        this.petRepository = petRepository;
        this.s3Service = s3Service;
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public User createUser(User user) {
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        return userRepository.save(user);
    }

    public boolean existsByEmail(String email) {
        return userRepository.existsByEmail(email);
    }

    public User getUserByUsername(String username) {
        return userRepository.findByUsername(username).orElse(null);
    }

    @Transactional
    public void deleteUser(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilizatorul nu a fost găsit."));

        if (user.getShelter() != null) {
            Shelter shelter = shelterRepository.findById(user.getShelter().getId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Adăpostul asociat nu a fost găsit."));

            user.setShelter(null);
            shelter.setUser(null);
            shelterRepository.delete(shelter);
        }

        List<Pet> userPets = petRepository.findAllByUserId(userId);

        for (Pet pet : userPets) {
            pet.setProfileImage(null);

            if (pet.getMediaFiles() != null && !pet.getMediaFiles().isEmpty()) {
                for (MediaFile mediaFile : pet.getMediaFiles()) {
                    s3Service.deleteFile(mediaFile.getS3Key());
                }
            }
        }

        userRepository.delete(user);
    }

    public void saveUser(User user) {
        userRepository.save(user);
    }

    public User getUserById(UUID userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilizatorul nu a fost găsit."));
    }

    public void updateUserProfile(UserUpdateDto dto) {
        User user = userRepository.findById(dto.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilizatorul nu există"));

        if (!user.getUsername().equals(dto.getUsername())) {
            if (userRepository.findUserByUsername(dto.getUsername()).isPresent()) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Acest username este deja folosit.");
            }
            user.setUsername(dto.getUsername());
        }

        user.setFirstName(dto.getFirstName());
        user.setLastName(dto.getLastName());
        user.setEmail(dto.getEmail());

        userRepository.save(user);
    }

    public boolean existsByUsername(String username) {
        return userRepository.findUserByUsername(username).isPresent();
    }
}
