package com.isa.kanban.security;

import java.util.Locale;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.event.EventListener;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.authentication.event.AuthenticationFailureBadCredentialsEvent;
import org.springframework.stereotype.Component;

/**
 * Registra cada login con credenciales incorrectas, para la alerta de Kibana (OWASP A09).
 * Nunca se registra la contraseña.
 */
@Component
public class LoginFailureLogger {

    private static final Logger LOG = LoggerFactory.getLogger(LoginFailureLogger.class);

    @EventListener
    public void onBadCredentials(AuthenticationFailureBadCredentialsEvent event) {
        // Un JWT inválido publica el mismo evento: solo interesa el login con usuario y contraseña
        if (event.getAuthentication() instanceof UsernamePasswordAuthenticationToken token) {
            LOG.warn("LOGIN_FAILED user={}", sanitize(token.getName()));
        }
    }

    /** El usuario lo escribe quien intenta entrar: sin espacios ni saltos de línea no puede falsear el log. */
    private static String sanitize(String username) {
        return username.toLowerCase(Locale.ENGLISH).replaceAll("[\\s\\p{Cntrl}]", "_");
    }
}
