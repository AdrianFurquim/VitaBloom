package vita.bloom.front.end.controller;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import vita.bloom.front.end.model.Cart;
import vita.bloom.front.end.model.Product;
import vita.bloom.front.end.model.User;
import vita.bloom.front.end.repository.CartRepository;
import vita.bloom.front.end.repository.ProductRepository;
import vita.bloom.front.end.repository.UserRepository;

@RestController
@RequestMapping("/api/carts")
@CrossOrigin(origins = { "http://localhost:5173", "http://localhost:3000" })
@Transactional
public class CartController {

    private static final int MAX_PER_ITEM = 99;

    private final CartRepository cartRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public CartController(CartRepository cartRepository,
            UserRepository userRepository,
            ProductRepository productRepository) {
        this.cartRepository = cartRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
    }

    public record AddItemRequest(
            @NotNull(message = "O produto é obrigatório.") Long product_id,
            @Min(value = 1, message = "A quantidade deve ser de pelo menos 1.")
            @Max(value = MAX_PER_ITEM, message = "A quantidade máxima por item é 99.") Integer quantity) {
    }

    public record UpdateItemRequest(
            @NotNull(message = "A quantidade é obrigatória.")
            @Min(value = 1, message = "A quantidade deve ser de pelo menos 1 (para remover, use DELETE).")
            @Max(value = MAX_PER_ITEM, message = "A quantidade máxima por item é 99.") Integer quantity) {
    }

    public record ItemResponse(
            Long product_id,
            String product_name,
            String image_url,
            BigDecimal unit_value,
            int quantity,
            BigDecimal subtotal) {
    }

    public record CartResponse(
            String user_id,
            List<ItemResponse> items,
            int total_items,
            BigDecimal total) {
    }

    @GetMapping("/{userId}")
    @Transactional(readOnly = true)
    public ResponseEntity<?> getCart(@PathVariable String userId) {
        if (!userRepository.existsById(userId)) {
            return error(HttpStatus.NOT_FOUND, "Usuário não encontrado.");
        }
        return ResponseEntity.ok(buildCart(userId));
    }

    @PostMapping("/{userId}/items")
    public ResponseEntity<?> addItem(@PathVariable String userId, @Valid @RequestBody AddItemRequest request) {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) {
            return error(HttpStatus.NOT_FOUND, "Usuário não encontrado.");
        }

        Product product = productRepository.findById(request.product_id()).orElse(null);
        if (product == null) {
            return error(HttpStatus.NOT_FOUND, "Produto não encontrado.");
        }

        int toAdd = request.quantity() == null ? 1 : request.quantity();

        Cart item = cartRepository.findByUserIdAndProductId(userId, product.getId()).orElse(null);
        boolean created = item == null;
        int newQuantity = (created ? 0 : item.getQuantity()) + toAdd;

        ResponseEntity<?> limitError = checkLimits(product, newQuantity);
        if (limitError != null) {
            return limitError;
        }

        if (created) {
            item = new Cart(user, product, newQuantity);
        } else {
            item.setQuantity(newQuantity);
        }
        cartRepository.save(item);

        return ResponseEntity.status(created ? HttpStatus.CREATED : HttpStatus.OK).body(buildCart(userId));
    }

    @PutMapping("/{userId}/items/{productId}")
    public ResponseEntity<?> updateItem(
            @PathVariable String userId,
            @PathVariable Long productId,
            @Valid @RequestBody UpdateItemRequest request) {

        Cart item = cartRepository.findByUserIdAndProductId(userId, productId).orElse(null);
        if (item == null) {
            return error(HttpStatus.NOT_FOUND, "Item não encontrado no carrinho.");
        }

        ResponseEntity<?> limitError = checkLimits(item.getProduct(), request.quantity());
        if (limitError != null) {
            return limitError;
        }

        item.setQuantity(request.quantity());
        cartRepository.save(item);

        return ResponseEntity.ok(buildCart(userId));
    }

    @DeleteMapping("/{userId}/items/{productId}")
    public ResponseEntity<?> removeItem(@PathVariable String userId, @PathVariable Long productId) {
        Cart item = cartRepository.findByUserIdAndProductId(userId, productId).orElse(null);
        if (item == null) {
            return error(HttpStatus.NOT_FOUND, "Item não encontrado no carrinho.");
        }

        cartRepository.delete(item);
        return ResponseEntity.ok(buildCart(userId));
    }

    @DeleteMapping("/{userId}")
    public ResponseEntity<?> clearCart(@PathVariable String userId) {
        if (!userRepository.existsById(userId)) {
            return error(HttpStatus.NOT_FOUND, "Usuário não encontrado.");
        }
        cartRepository.deleteByUserId(userId);
        return ResponseEntity.noContent().build();
    }

    private ResponseEntity<?> checkLimits(Product product, int quantity) {
        if (quantity > MAX_PER_ITEM) {
            return error(HttpStatus.CONFLICT, "A quantidade máxima por item é " + MAX_PER_ITEM + ".");
        }
        if (quantity > product.getStock()) {
            return error(HttpStatus.CONFLICT,
                    "Estoque insuficiente: restam " + product.getStock() + " unidade(s) de "
                            + product.getProductName() + ".");
        }
        return null;
    }

    private CartResponse buildCart(String userId) {
        List<Cart> carts = cartRepository.findByUserIdOrderByCreatedAtAsc(userId);

        List<ItemResponse> items = carts.stream()
                .map(c -> new ItemResponse(
                        c.getProduct().getId(),
                        c.getProduct().getProductName(),
                        c.getProduct().getImageUrl(),
                        c.getProduct().getFinalValue(),
                        c.getQuantity(),
                        c.getSubtotal()))
                .toList();

        int totalItems = items.stream().mapToInt(ItemResponse::quantity).sum();
        BigDecimal total = items.stream()
                .map(ItemResponse::subtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new CartResponse(userId, items, totalItems, total);
    }

    private ResponseEntity<Map<String, String>> error(HttpStatus status, String message) {
        return ResponseEntity.status(status).body(Map.of("message", message));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleValidation(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new LinkedHashMap<>();
        ex.getBindingResult().getFieldErrors()
                .forEach(f -> errors.putIfAbsent(f.getField(), f.getDefaultMessage()));
        return ResponseEntity.badRequest().body(errors);
    }
}