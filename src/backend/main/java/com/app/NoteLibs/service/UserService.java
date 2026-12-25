package com.app.NoteLibs.service;

import com.app.NoteLibs.dto.RegisterRequest;
import com.app.NoteLibs.enums.UserRole;
import com.app.NoteLibs.model.User;
import com.app.NoteLibs.repository.UserRepository;
import com.app.NoteLibs.security.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class UserService implements UserDetailsService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    /**
     * Spring Security gọi hàm này khi login (formLogin dùng "username" param).
     * Cho phép nhập username hoặc email vào cùng 1 ô.
     */
    @Override
    public UserDetails loadUserByUsername(String usernameOrEmail) throws UsernameNotFoundException {
        User user = userRepository.findByUsernameOrEmail(usernameOrEmail, usernameOrEmail)
                .orElseThrow(() -> new UsernameNotFoundException(
                        "Không tìm thấy tài khoản: " + usernameOrEmail));
        return new CustomUserDetails(user);
    }
    /**
     * Tạo user mới. Không kiểm tra trùng/khớp mật khẩu ở đây —
     * việc đó nằm ở AuthController (để add lỗi vào BindingResult, hiển thị lên form).
     */
    @Transactional
    public User register(RegisterRequest request) {
        User user = new User();
        user.setUsername(request.getUsername().trim());
        user.setEmail(request.getEmail().trim().toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRole(UserRole.USER);
        user.setReputation(0);
        user.setVerified(false);
        user.setBanned(false);
        user.setSuspicious(false);
        user.setCreatedAt(LocalDateTime.now());
        return userRepository.save(user);
    }
    /*
    Kiểm tra xem đã có tài khoản gmail đó đăng nhập chưa
     */
    @Transactional
    public User findOrCreateGoogleUser(String email, String name, String picture) {
        String normalizedEmail = email.trim().toLowerCase();
        User user = userRepository.findByEmail(normalizedEmail).orElseGet(() -> {
            User newUser = new User();
            newUser.setUsername(generateUniqueUsername(normalizedEmail));
            newUser.setEmail(normalizedEmail);
            newUser.setPasswordHash(passwordEncoder.encode(java.util.UUID.randomUUID().toString()));
            newUser.setRole(UserRole.USER);
            newUser.setNickname(name);
            newUser.setAvatarUrl(picture);
            newUser.setReputation(0);
            newUser.setVerified(true);
            newUser.setBanned(false);
            newUser.setSuspicious(false);
            newUser.setCreatedAt(LocalDateTime.now());
            return newUser;
        });
        user.setLastLoginAt(LocalDateTime.now());
        return userRepository.save(user);
    }
    /*
    Lấy username từ email
     */
    private String generateUniqueUsername(String email) {
        String base = email.substring(0, email.indexOf('@'))
                .replaceAll("[^a-zA-Z0-9_]", "_");
        if (base.length() > 40) {
            base = base.substring(0, 40);
        }
        String candidate = base;
        int suffix = 1;
        while (userRepository.existsByUsername(candidate)) {
            candidate = base + suffix;
            suffix++;
        }
        return candidate;
    }

    public boolean isUsernameTaken(String username) {
        return userRepository.existsByUsername(username);
    }

    public boolean isEmailTaken(String email) {
        return userRepository.existsByEmail(email.toLowerCase());
    }

}
