package org.mendez.mr.overloadlabapi.auth;

import org.mendez.mr.overloadlabapi.auth.dto.AuthResponse;
import org.mendez.mr.overloadlabapi.auth.dto.LoginRequest;
import org.mendez.mr.overloadlabapi.auth.dto.RegisterRequest;
import org.mendez.mr.overloadlabapi.auth.dto.UserResponse;
import org.mendez.mr.overloadlabapi.common.exception.ConflictException;
import org.mendez.mr.overloadlabapi.common.exception.NotFoundException;
import org.mendez.mr.overloadlabapi.common.exception.UnauthorizedException;
import org.mendez.mr.overloadlabapi.user.AppUser;
import org.mendez.mr.overloadlabapi.user.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.util.Locale;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final Clock clock;

    public AuthService(UserRepository users, PasswordEncoder passwordEncoder, JwtService jwtService, Clock clock) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.clock = clock;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = normalize(request.email());
        if (users.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("Ya existe una cuenta con ese email");
        }
        AppUser user = new AppUser(email, passwordEncoder.encode(request.password()), clock.instant());
        users.save(user);
        return AuthResponse.bearer(jwtService.generateToken(user), UserResponse.from(user));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        AppUser user = users.findByEmailIgnoreCase(normalize(request.email()))
                .orElseThrow(() -> new UnauthorizedException("Credenciales invalidas"));
        if (!user.isEnabled() || !passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new UnauthorizedException("Credenciales invalidas");
        }
        return AuthResponse.bearer(jwtService.generateToken(user), UserResponse.from(user));
    }

    @Transactional(readOnly = true)
    public UserResponse getUser(UUID userId) {
        return users.findById(userId)
                .map(UserResponse::from)
                .orElseThrow(() -> new NotFoundException("Usuario no encontrado"));
    }

    private String normalize(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
