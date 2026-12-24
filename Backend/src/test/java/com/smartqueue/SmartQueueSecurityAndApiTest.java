package com.smartqueue;

import com.smartqueue.entity.User;
import com.smartqueue.entity.enums.UserRole;
import com.smartqueue.entity.enums.UserStatus;
import com.smartqueue.security.JwtService;
import com.smartqueue.security.UserPrincipal;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import static org.junit.jupiter.api.Assertions.*;

class SmartQueueSecurityAndApiTest {

    @Test
    void bcryptPasswordEncoder_hashesAndMatchesSafely() {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        String raw = "HospitalSecure#2026";
        String hash = encoder.encode(raw);

        assertNotEquals(raw, hash);
        assertTrue(encoder.matches(raw, hash));
        assertFalse(encoder.matches("wrong-password", hash));
    }

    @Test
    void jwtService_generatesAndValidatesTokenForActiveUser() {
        JwtService jwtService = new JwtService(
                "SmartQueueHospitalEditionUnitTestSecretKeyMustBe256BitsLong!", 3600000L);

        User user = new User();
        user.setUserId(1);
        user.setName("Dr. Admin");
        user.setEmail("admin@verdantcare.example");
        user.setPassword("hashed");
        user.setRole(UserRole.ADMIN);
        user.setStatus(UserStatus.ACTIVE);

        UserPrincipal principal = new UserPrincipal(user);
        String token = jwtService.generateToken(principal);

        assertNotNull(token);
        assertEquals("admin@verdantcare.example", jwtService.extractEmail(token));
        assertTrue(jwtService.isTokenValid(token, principal));
    }
}
