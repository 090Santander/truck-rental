package cl.duoc.clientes.config;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;

import java.io.IOException;

@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /** Usuarios de demostración (los mismos en todos los microservicios). */
    @Bean
    public UserDetailsService userDetailsService(PasswordEncoder encoder) {
        return new InMemoryUserDetailsManager(
                User.withUsername("admin").password(encoder.encode("admin123")).roles(Rol.ADMIN.name()).build(),
                User.withUsername("empleado").password(encoder.encode("empleado123")).roles(Rol.EMPLEADO.name()).build(),
                User.withUsername("cliente").password(encoder.encode("cliente123")).roles(Rol.CLIENTE.name()).build()
        );
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        // Swagger y Actuator
                        .requestMatchers("/swagger-ui.html", "/swagger-ui/**", "/v3/api-docs/**", "/actuator/**").permitAll()

                        // Login: cualquier usuario autenticado
                        .requestMatchers("/api/auth/**").authenticated()

                        // Dashboards por rol
                        .requestMatchers("/api/dashboard/admin").hasRole(Rol.ADMIN.name())
                        .requestMatchers("/api/dashboard/empleado").hasAnyRole(Rol.ADMIN.name(), Rol.EMPLEADO.name())

                        // DELETE = solo ADMIN
                        .requestMatchers(HttpMethod.DELETE, "/api/clientes/**").hasRole(Rol.ADMIN.name())

                        // GET, POST y PUT = ADMIN y EMPLEADO
                        .requestMatchers("/api/clientes/**").hasAnyRole(Rol.ADMIN.name(), Rol.EMPLEADO.name())

                        .anyRequest().authenticated())
                // HTTP Basic sin el popup del navegador: los errores se devuelven en JSON
                .httpBasic(basic -> basic.authenticationEntryPoint((req, res, e) ->
                        json(res, HttpServletResponse.SC_UNAUTHORIZED, "Usuario o contraseña incorrectos")))
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint((req, res, e) ->
                                json(res, HttpServletResponse.SC_UNAUTHORIZED, "Debes iniciar sesión"))
                        .accessDeniedHandler((req, res, e) ->
                                json(res, HttpServletResponse.SC_FORBIDDEN, "Tu rol no tiene permiso para esta acción")));
        return http.build();
    }

    private static void json(HttpServletResponse res, int status, String message) throws IOException {
        res.setStatus(status);
        res.setContentType("application/json;charset=UTF-8");
        res.getWriter().write("{\"status\":" + status + ",\"message\":\"" + message + "\"}");
    }
}
