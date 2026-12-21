package com.swasthya.auth.service;

import com.swasthya.auth.dto.AuthResponse;
import com.swasthya.auth.dto.LoginRequest;
import com.swasthya.auth.dto.RegisterRequest;
import com.swasthya.auth.entity.User;
import com.swasthya.auth.exception.EmailAlreadyExistsException;
import com.swasthya.auth.repository.UserRepository;
import com.swasthya.auth.security.JwtUtils;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Set;

@Service
public class AuthServiceImpl implements AuthService {

    private static final Set<String> ALLOWED_ROLES = Set.of("PATIENT", "DOCTOR", "ADMIN");

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtils jwtUtils;

    @Value("${app.seed.demo-password:}")
    private String demoSeedPassword;

    @PostConstruct
    public void seedInitialUsers() {
        if (demoSeedPassword == null || demoSeedPassword.isBlank()) {
            return;
        }
        String encodedSeedPassword = passwordEncoder.encode(demoSeedPassword);
        if (!userRepository.existsByEmail("sunita.devi@gmail.com")) {
            User patient = new User("Sunita Devi", "sunita.devi@gmail.com", encodedSeedPassword, "PATIENT");
            userRepository.save(patient);
        }
        if (!userRepository.existsByEmail("dr.anita@civilhospital.org")) {
            User doctor = new User("Dr. Anita Verma", "dr.anita@civilhospital.org", encodedSeedPassword, "DOCTOR");
            userRepository.save(doctor);
        }
        if (!userRepository.existsByEmail("dr.rajesh@communityhealth.org")) {
            User doctor2 = new User("Dr. Rajesh Kumar Patel", "dr.rajesh@communityhealth.org", encodedSeedPassword, "DOCTOR");
            userRepository.save(doctor2);
        }
        if (!userRepository.existsByEmail("dr.meera@telehealth.org")) {
            User doctor3 = new User("Dr. Meera Sharma", "dr.meera@telehealth.org", encodedSeedPassword, "DOCTOR");
            userRepository.save(doctor3);
        }
        if (!userRepository.existsByEmail("doctor-test@gmail.com")) {
            User testDoctor = new User("Dr. Test Doctor", "doctor-test@gmail.com", encodedSeedPassword, "DOCTOR");
            userRepository.save(testDoctor);
        }
        if (!userRepository.existsByEmail("admin@swasthya-ai.org")) {
            User admin = new User("System Administrator", "admin@swasthya-ai.org", encodedSeedPassword, "ADMIN");
            userRepository.save(admin);
        }
    }

    @Override
    public AuthResponse login(LoginRequest request) {
        String cleanEmail = request.getEmail() != null ? request.getEmail().trim().toLowerCase() : "";
        User user = userRepository.findByEmail(cleanEmail)
                .orElseGet(() -> userRepository.findAll().stream()
                        .filter(u -> u.getEmail().equalsIgnoreCase(cleanEmail))
                        .findFirst()
                        .orElseThrow(() -> new RuntimeException("Invalid email or password")));

        String rawPassword = request.getPassword();
        boolean matches = rawPassword != null && passwordEncoder.matches(rawPassword, user.getPassword());

        if (!matches) {
            throw new RuntimeException("Invalid email or password");
        }

        String token = jwtUtils.generateToken(user.getId(), user.getEmail(), user.getName(), user.getRole());
        return new AuthResponse(token, user.getId(), user.getName(), user.getEmail(), user.getRole());
    }

    @Override
    public AuthResponse register(RegisterRequest request) {
        // Public registration always assigns the least-privileged PATIENT role.
        return createAccount(request, "PATIENT");
    }

    @Override
    public AuthResponse createUserWithRole(RegisterRequest request) {
        String requestedRole = normalizeRole(request.getRole());
        return createAccount(request, requestedRole);
    }

    @Override
    public User updateUserRole(String email, String role) {
        String cleanEmail = email != null ? email.trim().toLowerCase() : "";
        if (cleanEmail.isEmpty()) {
            throw new RuntimeException("Email is required");
        }
        String validRole = normalizeRole(role);
        User user = userRepository.findByEmail(cleanEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setRole(validRole);
        return userRepository.save(user);
    }

    private AuthResponse createAccount(RegisterRequest request, String assignedRole) {
        String cleanEmail = request.getEmail() != null ? request.getEmail().trim().toLowerCase() : "";
        if (cleanEmail.isEmpty()) {
            throw new RuntimeException("Email is required");
        }

        if (userRepository.existsByEmail(cleanEmail)) {
            throw new EmailAlreadyExistsException("An account with this email already exists");
        }

        if (request.getPassword() == null || request.getPassword().trim().length() < 8) {
            throw new RuntimeException("Password must be at least 8 characters long");
        }

        User user = new User(
                request.getName(),
                cleanEmail,
                passwordEncoder.encode(request.getPassword()),
                assignedRole
        );

        User savedUser = userRepository.save(user);
        String token = jwtUtils.generateToken(savedUser.getId(), savedUser.getEmail(), savedUser.getName(), savedUser.getRole());
        return new AuthResponse(token, savedUser.getId(), savedUser.getName(), savedUser.getEmail(), savedUser.getRole());
    }

    private String normalizeRole(String role) {
        if (role == null || role.isBlank()) {
            throw new RuntimeException("Role is required");
        }
        String normalized = role.trim().toUpperCase();
        if (!ALLOWED_ROLES.contains(normalized)) {
            throw new RuntimeException("Invalid role: " + role);
        }
        return normalized;
    }

    @Override
    public User getUserByEmail(String email) {
        String cleanEmail = email != null ? email.trim().toLowerCase() : "";
        return userRepository.findByEmail(cleanEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}
