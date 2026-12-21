package com.swasthya.auth.service;

import com.swasthya.auth.dto.AuthResponse;
import com.swasthya.auth.dto.LoginRequest;
import com.swasthya.auth.dto.RegisterRequest;
import com.swasthya.auth.entity.User;

public interface AuthService {
    AuthResponse login(LoginRequest request);
    AuthResponse register(RegisterRequest request);
    AuthResponse createUserWithRole(RegisterRequest request);
    User updateUserRole(String email, String role);
    User getUserByEmail(String email);
}
