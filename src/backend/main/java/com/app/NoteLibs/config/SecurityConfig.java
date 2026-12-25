package com.app.NoteLibs.config;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import com.app.NoteLibs.security.CustomOAuth2UserService;
import lombok.RequiredArgsConstructor;

@Configuration
@RequiredArgsConstructor

public class SecurityConfig {
    private final CustomOAuth2UserService customOAuth2UserService;
    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }


    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/images/**","/css/**","/js/**").permitAll()
                        .requestMatchers("/", "/login", "/register", "/top-works", "/top-authors",
                                "/discussions", "/genres/**", "/contribute").permitAll()
                        .requestMatchers("/api/**").permitAll()
                        .requestMatchers("/profile", "/settings").authenticated() // các trang thật sự cần login
                        .anyRequest().permitAll() // hoặc .authenticated() tuỳ ý đồ
                )

                .formLogin(form -> form
                        .loginPage("/login")
                        .defaultSuccessUrl("/", true)
                        .permitAll()

                )
                .oauth2Login(oauth2 -> oauth2
                        .userInfoEndpoint(userInfo -> userInfo
                                .userService(customOAuth2UserService))
                        .loginPage("http://localhost:5173/login")
                        .defaultSuccessUrl("http://localhost:5173/", true)
                        .failureUrl("http://localhost:5173/login?error=google")
                        .permitAll()
                ).logout(logout -> logout
                        .logoutUrl("/logout")
                        .logoutSuccessUrl("/?logout")
                        .permitAll()
                );
        return http.build();
    }
}
