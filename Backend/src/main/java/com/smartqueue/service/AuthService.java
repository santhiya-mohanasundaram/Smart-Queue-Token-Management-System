package com.smartqueue.service;

import com.smartqueue.dto.AuthDtos.LoginRequest;
import com.smartqueue.dto.AuthDtos.LoginResponse;
import com.smartqueue.dto.AuthDtos.UserProfileResponse;
import com.smartqueue.entity.Staff;
import com.smartqueue.entity.User;
import com.smartqueue.exception.ResourceNotFoundException;
import com.smartqueue.repository.StaffRepository;
import com.smartqueue.repository.UserRepository;
import com.smartqueue.security.JwtService;
import com.smartqueue.security.UserPrincipal;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final StaffRepository staffRepository;

    public AuthService(
            AuthenticationManager authenticationManager,
            JwtService jwtService,
            UserRepository userRepository,
            StaffRepository staffRepository) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.userRepository = userRepository;
        this.staffRepository = staffRepository;
    }

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email().trim(), request.password()));
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        String jwt = jwtService.generateToken(principal);
        UserProfileResponse profile = buildProfile(principal.getUserId());
        return new LoginResponse(jwt, "Bearer", profile);
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getCurrentUser(UserPrincipal principal) {
        return buildProfile(principal.getUserId());
    }

    private UserProfileResponse buildProfile(Integer userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
        Staff staff = staffRepository.findByUser_UserId(userId).orElse(null);

        return new UserProfileResponse(
                user.getUserId(),
                user.getName(),
                user.getEmail(),
                user.getRole().name(),
                user.getStatus().name(),
                staff != null ? staff.getStaffId() : null,
                staff != null && staff.getDepartment() != null ? staff.getDepartment().getDepartmentId() : null,
                staff != null && staff.getDepartment() != null ? staff.getDepartment().getDepartmentName() : null,
                staff != null && staff.getCounter() != null ? staff.getCounter().getCounterId() : null,
                staff != null && staff.getCounter() != null ? staff.getCounter().getCounterName() : null
        );
    }
}
