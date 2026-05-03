package com.yumrush.service;

import com.yumrush.dto.user.UserResponse;
import com.yumrush.exception.BadRequestException;
import com.yumrush.exception.ResourceNotFoundException;
import com.yumrush.model.User;
import com.yumrush.model.enums.Role;
import com.yumrush.repository.UserRepository;
import com.yumrush.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * User profile reads and admin listing.
 */
@Service
@RequiredArgsConstructor
public class UserService {

    private static final Logger log = LoggerFactory.getLogger(UserService.class);

    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public UserResponse me() {
        Long id = SecurityUtils.requireCurrentUser().getId();
        return toResponse(userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found")));
    }

    @Transactional(readOnly = true)
    public UserResponse findById(Long userId) {
        Long me = SecurityUtils.requireCurrentUser().getId();
        Role role = SecurityUtils.requireCurrentUser().getRole();
        if (!me.equals(userId) && role != Role.ADMIN) {
            throw new ResourceNotFoundException("User not found: " + userId);
        }
        return toResponse(userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId)));
    }

    @Transactional(readOnly = true)
    public List<UserResponse> findAll() {
        if (SecurityUtils.requireCurrentUser().getRole() != Role.ADMIN) {
            throw new BadRequestException("Admin only");
        }
        log.debug("Admin listing all users");
        return userRepository.findAll().stream().map(this::toResponse).toList();
    }

    private UserResponse toResponse(User u) {
        return UserResponse.builder()
                .id(u.getId())
                .email(u.getEmail())
                .fullName(u.getFullName())
                .role(u.getRole())
                .createdAt(u.getCreatedAt())
                .build();
    }
}
