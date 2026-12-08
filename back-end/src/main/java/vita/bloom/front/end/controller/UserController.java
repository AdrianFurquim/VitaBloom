package vita.bloom.front.end.controller;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import vita.bloom.front.end.model.User;
import vita.bloom.front.end.repository.UserRepository;
import vita.bloom.front.end.security.JwtService;

/**
 * Usuários. As permissões de cada rota (público, próprio usuário ou admin)
 * ficam no WebSecurityConfig. O CORS também é configurado lá.
 */
@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public UserController(UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public record LoginRequest(
            @NotBlank(message = "O e-mail é obrigatório.") String email,
            @NotBlank(message = "A senha é obrigatória.") String password) {
    }

    public record LoginResponse(String token, String token_type, long expires_in, User user) {
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        String email = request.email().trim().toLowerCase();

        return userRepository.findByEmail(email)
                .filter(u -> passwordEncoder.matches(request.password(), u.getPassword()))
                .<ResponseEntity<?>>map(u -> ResponseEntity.ok(new LoginResponse(
                        jwtService.generateToken(u),
                        "Bearer",
                        jwtService.getExpirationSeconds(),
                        u)))
                .orElseGet(() -> error(HttpStatus.UNAUTHORIZED, "E-mail ou senha inválidos."));
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(Authentication authentication) {
        return userRepository.findById(authentication.getName())
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> error(HttpStatus.NOT_FOUND, "Usuário não encontrado."));
    }

    @GetMapping
    public ResponseEntity<List<User>> getAllUsers(@RequestParam(required = false) String search) {
        if (search != null && !search.isBlank()) {
            return ResponseEntity.ok(userRepository.findByUsernameContainingIgnoreCase(search.trim()));
        }
        return ResponseEntity.ok(userRepository.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<User> getUserById(@PathVariable String id) {
        return userRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> createUser(@Valid @RequestBody User user) {
        if (user.getPassword() == null || user.getPassword().isBlank()) {
            return error(HttpStatus.BAD_REQUEST, "A senha é obrigatória.");
        }
        if (userRepository.existsByEmail(user.getEmail())) {
            return error(HttpStatus.CONFLICT, "Já existe um usuário com esse e-mail.");
        }
        if (userRepository.existsByCpf(user.getCpf())) {
            return error(HttpStatus.CONFLICT, "Já existe um usuário com esse CPF.");
        }

        user.setId(null);
        user.setPassword(passwordEncoder.encode(user.getPassword()));

        User savedUser = userRepository.save(user);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedUser);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateUser(@PathVariable String id, @Valid @RequestBody User user) {
        return userRepository.findById(id)
                .<ResponseEntity<?>>map(existing -> {

                    boolean emailEmUso = userRepository.findByEmail(user.getEmail())
                            .filter(other -> !other.getId().equals(id))
                            .isPresent();
                    if (emailEmUso) {
                        return error(HttpStatus.CONFLICT, "Já existe um usuário com esse e-mail.");
                    }

                    boolean cpfEmUso = userRepository.findByCpf(user.getCpf())
                            .filter(other -> !other.getId().equals(id))
                            .isPresent();
                    if (cpfEmUso) {
                        return error(HttpStatus.CONFLICT, "Já existe um usuário com esse CPF.");
                    }

                    existing.setUsername(user.getUsername());
                    existing.setEmail(user.getEmail());
                    existing.setCpf(user.getCpf());
                    existing.setLocal(user.getLocal());
                    existing.setCountry(user.getCountry());
                    existing.setCep(user.getCep());

                    if (user.getPassword() != null && !user.getPassword().isBlank()) {
                        existing.setPassword(passwordEncoder.encode(user.getPassword()));
                    }

                    return ResponseEntity.ok(userRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable String id) {
        if (!userRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        userRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleValidation(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new LinkedHashMap<>();
        ex.getBindingResult().getFieldErrors()
                .forEach(f -> errors.putIfAbsent(f.getField(), f.getDefaultMessage()));
        return ResponseEntity.badRequest().body(errors);
    }

    private ResponseEntity<Map<String, String>> error(HttpStatus status, String message) {
        return ResponseEntity.status(status).body(Map.of("message", message));
    }
}
