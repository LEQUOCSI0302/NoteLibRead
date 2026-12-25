package com.app.NoteLibs.controller;

import com.app.NoteLibs.dto.LoginRequest;
import com.app.NoteLibs.dto.RegisterRequest;
import com.app.NoteLibs.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.validation.BindingResult;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    private final UserService userService;
    private final AuthenticationManager authenticationManager;
    @PostMapping("/register")
    /*
        RegisterRequest là nhận chuỗi json từ fe và kiểm tra lỗi
        @RequestBody sẽ đọc body chuyển từ json sang đối tượng để ánh xạ giá trị của từng key
        BindingResult là chứa kết quả kiểm tra lỗi của RegisterRequest
     */
    public ResponseEntity<?> doRegister(@RequestBody @Valid RegisterRequest request,
                                        BindingResult result) {
        Map<String, String> errors = new HashMap<>();

        if (result.hasErrors()) {
            for (FieldError error : result.getFieldErrors()) {
                errors.put(error.getField(), error.getDefaultMessage());
            }
            // Nếu có lỗi thì chặn lại và gửi lại cho fe
            return ResponseEntity.badRequest().body(errors);
        }

        if (!request.getPassword().equals(request.getConfirmPassword())) {
            errors.put("confirmPassword", "Mật khẩu nhập lại không khớp");
            return ResponseEntity.badRequest().body(errors);
        }

        if (userService.isUsernameTaken(request.getUsername())) {
            errors.put("username", "Tên đăng nhập đã được sử dụng");
            return ResponseEntity.status(HttpStatus.CONFLICT).body(errors);
        }

        if (userService.isEmailTaken(request.getEmail())) {
            errors.put("email", "Email đã được sử dụng");
            return ResponseEntity.status(HttpStatus.CONFLICT).body(errors);
        }
        /*
        Nếu không có lỗi thì đăng ký tài khoản
         */
        userService.register(request);

        Map<String, String> body = new HashMap<>();
        body.put("username", request.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED).body(body);
    }
    @PostMapping("/login")
    public ResponseEntity<?> doLogin(@RequestBody @Valid LoginRequest request,
                                     HttpServletRequest httpRequest) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getUsername(), request.getPassword()));
            /*
            NOTE: Tạo ra cái context mới để lưu dữ liệu đăng nhập
            Nếu mà không createEmptyContext() thì nếu sử dụng getContext thì sẽ gây lỗi raceCondition
            -> Nếu context A đang request mà dùng getContext thì sẽ gây lỗi raceCondition nếu context B đang request cùng lúc
            Nếu dùng creayeEmptyContext thì sẽ không gây lỗi khi context A  có request
            còn context A không có request thì Garbage Collector sẽ xóa context A đi
             */
            SecurityContext context = SecurityContextHolder.createEmptyContext();
            context.setAuthentication(authentication);
            SecurityContextHolder.setContext(context);
            /*\
            NOTE: lƯU VÀO Session
             */
            httpRequest.getSession(true)
                    .setAttribute(HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY, context);

            Map<String, String> body = new HashMap<>();
            body.put("username", authentication.getName());
            return ResponseEntity.ok(body);
        } catch (BadCredentialsException e) {
            Map<String, String> body = new HashMap<>();
            body.put("message", "Sai tên đăng nhập hoặc mật khẩu!");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(body);
        }
    }
    /*
    Giusp header lấy dữ liệu
    - Không tham gia vào quá trình đăng nhập google
     */
    @GetMapping("/me")
    public ResponseEntity<?> me(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()
                || authentication instanceof AnonymousAuthenticationToken) {
            return ResponseEntity.status(401).body(Map.of("message", "Chưa đăng nhập"));
        }
        String avatarUrl = null;
        String email = null;
        String name = authentication.getName();

        if (authentication.getPrincipal() instanceof OAuth2User oauthUser) {
            email = oauthUser.getAttribute("email");
            name = oauthUser.getAttribute("name");
            avatarUrl = oauthUser.getAttribute("picture");
        }
        return ResponseEntity.ok(Map.of(
                "username", name != null ? name : "",
                "email", email != null ? email : "",
                "avatarUrl", avatarUrl != null ? avatarUrl : ""
        ));
    }
}
