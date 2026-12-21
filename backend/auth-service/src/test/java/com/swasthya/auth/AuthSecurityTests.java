package com.swasthya.auth;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.swasthya.auth.entity.User;
import com.swasthya.auth.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.security.SecureRandom;
import java.util.Base64;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class AuthSecurityTests {

    private static final String TEST_JWT_SECRET = generateSecret();
    private static final String TEST_ADMIN_EMAIL = "admin.test@example.com";
    private static final String TEST_ADMIN_PASSWORD = generatePassword();

    private static String generateSecret() {
        byte[] bytes = new byte[32];
        new SecureRandom().nextBytes(bytes);
        return Base64.getEncoder().encodeToString(bytes);
    }

    private static String generatePassword() {
        byte[] bytes = new byte[12];
        new SecureRandom().nextBytes(bytes);
        return "Pw_" + Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    @DynamicPropertySource
    static void configureProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", () -> "jdbc:h2:mem:authsec;DB_CLOSE_DELAY=-1;MODE=Oracle");
        registry.add("spring.h2.console.enabled", () -> "false");
        registry.add("jwt.secret", () -> TEST_JWT_SECRET);
        registry.add("app.seed.demo-password", () -> "");
        registry.add("management.endpoints.web.exposure.include", () -> "health");
        registry.add("management.endpoint.health.show-details", () -> "never");
    }

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    void setUp() {
        userRepository.deleteAll();
        userRepository.save(new User(
                "Admin Test",
                TEST_ADMIN_EMAIL,
                passwordEncoder.encode(TEST_ADMIN_PASSWORD),
                "ADMIN"
        ));
    }

    @Test
    void normalPatientRegistrationAndLoginWorkWithBcrypt() throws Exception {
        String email = "patient.normal@example.com";
        String password = generatePassword();

        MvcResult regResult = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Normal Patient",
                                "email", email,
                                "password", password
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.role").value("PATIENT"))
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andReturn();

        User saved = userRepository.findByEmail(email).orElseThrow();
        assertNotEquals(password, saved.getPassword(), "Password must be BCrypt-hashed");
        assertTrue(passwordEncoder.matches(password, saved.getPassword()));

        // Login with chosen password succeeds
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", email,
                                "password", password
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("PATIENT"))
                .andExpect(jsonPath("$.token").isNotEmpty());

        // Login using the stored BCrypt hash directly must fail (no plaintext comparison fallback)
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", email,
                                "password", saved.getPassword()
                        ))))
                .andExpect(status().isUnauthorized());

        // /auth/me works with returned token
        String token = objectMapper.readTree(regResult.getResponse().getContentAsString()).get("token").asText();
        mockMvc.perform(get("/api/v1/auth/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email))
                .andExpect(jsonPath("$.role").value("PATIENT"));
    }

    @Test
    void duplicateRegistrationReturnsConflictWithoutJwt() throws Exception {
        String password = generatePassword();

        // Attempt to hijack existing ADMIN account via duplicate registration
        MvcResult result = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Attacker",
                                "email", TEST_ADMIN_EMAIL.toUpperCase(),
                                "password", password,
                                "role", "ADMIN"
                        ))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.token").doesNotExist())
                .andExpect(jsonPath("$.error").value("An account with this email already exists"))
                .andReturn();

        assertFalse(result.getResponse().getContentAsString().contains("token"));

        // Existing ADMIN password must remain unchanged
        User admin = userRepository.findByEmail(TEST_ADMIN_EMAIL).orElseThrow();
        assertTrue(passwordEncoder.matches(TEST_ADMIN_PASSWORD, admin.getPassword()));
        assertFalse(passwordEncoder.matches(password, admin.getPassword()));
    }

    @Test
    void publicRegistrationAlwaysAssignsPatientAndBlocksRoleEscalation() throws Exception {
        String[] attemptedRoles = new String[]{"ADMIN", "DOCTOR", "SUPERADMIN", "admin"};
        for (int i = 0; i < attemptedRoles.length; i++) {
            String attemptedRole = attemptedRoles[i];
            String email = "escalate." + i + "." + attemptedRole.toLowerCase() + "@example.com";
            String password = generatePassword();

            mockMvc.perform(post("/api/v1/auth/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(Map.of(
                                    "name", "Escalation Test",
                                    "email", email,
                                    "password", password,
                                    "role", attemptedRole
                            ))))
                    .andExpect(status().isCreated())
                    .andExpect(jsonPath("$.role").value("PATIENT"))
                    .andExpect(jsonPath("$.token").isNotEmpty());

            User saved = userRepository.findByEmail(email).orElseThrow();
            assertEquals("PATIENT", saved.getRole());
        }
    }

    @Test
    void shortPasswordIsRejectedOnRegister() throws Exception {
        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Short Pw",
                                "email", "short.pw@example.com",
                                "password", "1234567"
                        ))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Password must be at least 8 characters long"));
    }

    @Test
    void privilegedEndpointsRequireAdminRole() throws Exception {
        // Unauthenticated requests -> 401
        mockMvc.perform(post("/api/v1/auth/admin/users")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "No Auth Doc",
                                "email", "noauth.doc@example.com",
                                "password", generatePassword(),
                                "role", "DOCTOR"
                        ))))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(put("/api/v1/auth/users/role")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "someone@example.com",
                                "role", "DOCTOR"
                        ))))
                .andExpect(status().isUnauthorized());

        // Patient token -> 403
        String patEmail = "regular.patient@example.com";
        String patPw = generatePassword();
        MvcResult patRes = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Regular Patient",
                                "email", patEmail,
                                "password", patPw
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        String patToken = objectMapper.readTree(patRes.getResponse().getContentAsString()).get("token").asText();

        mockMvc.perform(put("/api/v1/auth/users/role")
                        .header("Authorization", "Bearer " + patToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", patEmail,
                                "role", "ADMIN"
                        ))))
                .andExpect(status().isForbidden());
    }

    @Test
    void authorizedAdminCanCreateDoctorAndPromoteApprovedApplicant() throws Exception {
        String adminToken = loginAndGetToken(TEST_ADMIN_EMAIL, TEST_ADMIN_PASSWORD);

        // 1. Admin creates a doctor account directly
        String directDocEmail = "direct.doc@example.com";
        String directDocPw = generatePassword();
        mockMvc.perform(post("/api/v1/auth/admin/users")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Dr. Direct",
                                "email", directDocEmail,
                                "password", directDocPw,
                                "role", "DOCTOR"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.role").value("DOCTOR"))
                .andExpect(jsonPath("$.token").isNotEmpty());

        // 2. Applicant registers publicly (gets PATIENT), then Admin promotes to DOCTOR upon approval
        String appEmail = "applicant.doc@example.com";
        String appPw = generatePassword();
        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Dr. Applicant",
                                "email", appEmail,
                                "password", appPw,
                                "role", "DOCTOR"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.role").value("PATIENT"));

        mockMvc.perform(put("/api/v1/auth/users/role")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", appEmail,
                                "role", "DOCTOR"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("DOCTOR"));

        // Promoted doctor logs in with their chosen password and gets DOCTOR role
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", appEmail,
                                "password", appPw
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("DOCTOR"))
                .andExpect(jsonPath("$.token").isNotEmpty());
    }

    @Test
    void deleteUserEndpointRequiresAdminRole() throws Exception {
        String adminToken = loginAndGetToken(TEST_ADMIN_EMAIL, TEST_ADMIN_PASSWORD);

        // Create target patient, secondary target patient (for delete by userId), and a doctor user
        String patientEmail = "delete.patient@example.com";
        String patientPw = generatePassword();
        MvcResult patRes = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Target Patient",
                                "email", patientEmail,
                                "password", patientPw
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        String patientToken = objectMapper.readTree(patRes.getResponse().getContentAsString()).get("token").asText();

        String secondEmail = "delete.byid@example.com";
        MvcResult secondRes = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Target By Id",
                                "email", secondEmail,
                                "password", generatePassword()
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        long secondUserId = objectMapper.readTree(secondRes.getResponse().getContentAsString()).get("userId").asLong();

        String doctorEmail = "delete.doctor@example.com";
        String doctorPw = generatePassword();
        MvcResult docRes = mockMvc.perform(post("/api/v1/auth/admin/users")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Dr. Tester",
                                "email", doctorEmail,
                                "password", doctorPw,
                                "role", "DOCTOR"
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        String doctorToken = objectMapper.readTree(docRes.getResponse().getContentAsString()).get("token").asText();

        // 1. Unauthenticated (missing header and invalid token) -> 401
        mockMvc.perform(delete("/api/v1/auth/users").param("email", patientEmail))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(delete("/api/v1/auth/users")
                        .header("Authorization", "Bearer invalid.token.value")
                        .param("email", patientEmail))
                .andExpect(status().isUnauthorized());
        assertTrue(userRepository.existsByEmail(patientEmail));

        // 2. PATIENT request -> 403
        mockMvc.perform(delete("/api/v1/auth/users")
                        .header("Authorization", "Bearer " + patientToken)
                        .param("email", secondEmail))
                .andExpect(status().isForbidden());
        assertTrue(userRepository.existsByEmail(secondEmail));

        // 3. DOCTOR request -> 403
        mockMvc.perform(delete("/api/v1/auth/users")
                        .header("Authorization", "Bearer " + doctorToken)
                        .param("email", patientEmail))
                .andExpect(status().isForbidden());
        assertTrue(userRepository.existsByEmail(patientEmail));

        // 4. ADMIN request -> 200 (deletes by email and by userId)
        mockMvc.perform(delete("/api/v1/auth/users")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("email", patientEmail))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("User deleted successfully"));
        assertFalse(userRepository.existsByEmail(patientEmail));

        mockMvc.perform(delete("/api/v1/auth/users")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("userId", String.valueOf(secondUserId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("User deleted successfully"));
        assertFalse(userRepository.existsByEmail(secondEmail));
    }

    @Test
    void deletedAdminTokenReturnsUnauthorizedInsteadOfServerError() throws Exception {
        String adminToken = loginAndGetToken(TEST_ADMIN_EMAIL, TEST_ADMIN_PASSWORD);

        // Delete the admin account while its JWT is still valid and unexpired
        userRepository.findByEmail(TEST_ADMIN_EMAIL).ifPresent(userRepository::delete);
        assertFalse(userRepository.existsByEmail(TEST_ADMIN_EMAIL));

        // All three admin-protected endpoints must return 401 (never 500 or 200)
        mockMvc.perform(post("/api/v1/auth/admin/users")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Ghost Create",
                                "email", "ghost.create@example.com",
                                "password", generatePassword(),
                                "role", "DOCTOR"
                        ))))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error").value("Invalid or expired token"));

        mockMvc.perform(put("/api/v1/auth/users/role")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "someone@example.com",
                                "role", "ADMIN"
                        ))))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error").value("Invalid or expired token"));

        mockMvc.perform(delete("/api/v1/auth/users")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("email", "someone@example.com"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error").value("Invalid or expired token"));
    }

    @Test
    void actuatorHealthIsPublicWithoutDetailsAndEnvIsNotExposed() throws Exception {
        MvcResult healthResult = mockMvc.perform(get("/actuator/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andReturn();

        String healthBody = healthResult.getResponse().getContentAsString();
        assertFalse(healthBody.contains("components"), "Health endpoint must not expose component details");
        assertFalse(healthBody.contains("database"), "Health endpoint must not expose database details");

        MvcResult envResult = mockMvc.perform(get("/actuator/env")).andReturn();
        int envStatus = envResult.getResponse().getStatus();
        assertTrue(envStatus == 401 || envStatus == 403 || envStatus == 404,
                "Expected /actuator/env to be blocked or unexposed, got HTTP " + envStatus);
    }

    private String loginAndGetToken(String email, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", email,
                                "password", password
                        ))))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("token").asText();
    }
}
