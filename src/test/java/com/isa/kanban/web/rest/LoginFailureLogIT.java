package com.isa.kanban.web.rest;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import ch.qos.logback.classic.Logger;
import ch.qos.logback.classic.spi.ILoggingEvent;
import ch.qos.logback.core.read.ListAppender;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.isa.kanban.IntegrationTest;
import com.isa.kanban.security.LoginFailureLogger;
import com.isa.kanban.web.rest.vm.LoginVM;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

/** El evento {@code LOGIN_FAILED} sale solo cuando las credenciales del login son incorrectas. */
@AutoConfigureMockMvc
@IntegrationTest
class LoginFailureLogIT {

    @Autowired
    private ObjectMapper om;

    @Autowired
    private MockMvc mockMvc;

    private final ListAppender<ILoggingEvent> appender = new ListAppender<>();
    private final Logger logger = (Logger) LoggerFactory.getLogger(LoginFailureLogger.class);

    @BeforeEach
    void capturarLog() {
        appender.start();
        logger.addAppender(appender);
    }

    @AfterEach
    void soltarLog() {
        logger.detachAppender(appender);
    }

    @Test
    void claveIncorrecta_registraElUsuarioSinLaClave() throws Exception {
        login("admin", "clave-secreta-mal").andExpect(status().isUnauthorized());

        assertThat(appender.list).extracting(ILoggingEvent::getFormattedMessage).containsExactly("LOGIN_FAILED user=admin");
    }

    @Test
    void usuarioInexistenteConEspacios_noPuedeFalsearCampos() throws Exception {
        login("No Existe\nuser=admin", "clave").andExpect(status().isUnauthorized());

        assertThat(appender.list).extracting(ILoggingEvent::getFormattedMessage).containsExactly("LOGIN_FAILED user=no_existe_user=admin");
    }

    @Test
    void loginCorrecto_noRegistraNada() throws Exception {
        login("admin", "admin").andExpect(status().isOk());

        assertThat(appender.list).isEmpty();
    }

    @Test
    void tokenInvalido_noCuentaComoLoginFallido() throws Exception {
        mockMvc.perform(get("/api/boards").header("Authorization", "Bearer no-es-un-jwt")).andExpect(status().isUnauthorized());

        assertThat(appender.list).isEmpty();
    }

    private ResultActions login(String username, String password) throws Exception {
        LoginVM login = new LoginVM();
        login.setUsername(username);
        login.setPassword(password);
        return mockMvc.perform(post("/api/authenticate").contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(login)));
    }
}
