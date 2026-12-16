package org.mendez.mr.overloadlabapi.common;

import org.mendez.mr.overloadlabapi.common.exception.UnauthorizedException;
import org.springframework.security.core.Authentication;

import java.util.UUID;

public final class SecurityUtils {

    private SecurityUtils() {
    }

    public static UUID userId(Authentication authentication) {
        if (authentication == null || authentication.getName() == null || authentication.getName().isBlank()) {
            throw new UnauthorizedException("No autenticado");
        }
        try {
            return UUID.fromString(authentication.getName());
        } catch (IllegalArgumentException exception) {
            throw new UnauthorizedException("Token invalido");
        }
    }
}
