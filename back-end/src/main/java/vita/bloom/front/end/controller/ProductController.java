package vita.bloom.front.end.controller;

import java.io.IOException;
import java.math.BigDecimal;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MultipartFile;

import jakarta.validation.Validator;
import jakarta.validation.ConstraintViolation;
import vita.bloom.front.end.model.Product;
import vita.bloom.front.end.repository.ProductRepository;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = { "http://localhost:5173", "http://localhost:3000" })
public class ProductController {

    private static final long MAX_IMAGE_BYTES = 2L * 1024 * 1024; // 2 MB
    private static final Set<String> ALLOWED_IMAGE_TYPES = Set.of("image/jpeg", "image/png", "image/webp");

    private final ProductRepository productRepository;
    private final Validator validator;

    public ProductController(ProductRepository productRepository, Validator validator) {
        this.productRepository = productRepository;
        this.validator = validator;
    }

    @GetMapping
    public ResponseEntity<List<Product>> getAllProducts(
            @RequestParam(defaultValue = "") String search,
            @RequestParam(defaultValue = "") String category) {
        return ResponseEntity.ok(productRepository.filter(search.trim(), category.trim()));
    }

    @GetMapping("/offers")
    public ResponseEntity<List<Product>> getOffers() {
        return ResponseEntity.ok(productRepository.findByOnOfferTrue());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Product> getProductById(@PathVariable Long id) {
        return productRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> createProduct(
            @RequestParam(name = "product_name", required = false) String productName,
            @RequestParam(required = false) String description,
            @RequestParam(required = false) BigDecimal value,
            @RequestParam(required = false) String category,
            @RequestParam(defaultValue = "0") Integer stock,
            @RequestParam(name = "on_offer", defaultValue = "false") boolean onOffer,
            @RequestParam(name = "offer_value", required = false) BigDecimal offerValue,
            @RequestParam(required = false) MultipartFile image) throws IOException {

        Product product = new Product();
        applyFields(product, productName, description, value, category, stock, onOffer, offerValue);

        Map<String, String> errors = validate(product, image);
        if (!errors.isEmpty()) {
            return ResponseEntity.badRequest().body(errors);
        }

        applyImage(product, image);

        return ResponseEntity.status(HttpStatus.CREATED).body(productRepository.save(product));
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> updateProduct(
            @PathVariable Long id,
            @RequestParam(name = "product_name", required = false) String productName,
            @RequestParam(required = false) String description,
            @RequestParam(required = false) BigDecimal value,
            @RequestParam(required = false) String category,
            @RequestParam(defaultValue = "0") Integer stock,
            @RequestParam(name = "on_offer", defaultValue = "false") boolean onOffer,
            @RequestParam(name = "offer_value", required = false) BigDecimal offerValue,
            @RequestParam(required = false) MultipartFile image) throws IOException {

        return productRepository.findById(id)
                .<ResponseEntity<?>>map(existing -> {
                    Product candidate = new Product();
                    applyFields(candidate, productName, description, value, category, stock, onOffer, offerValue);

                    Map<String, String> errors = validate(candidate, image);
                    if (!errors.isEmpty()) {
                        return ResponseEntity.badRequest().body(errors);
                    }

                    applyFields(existing, productName, description, value, category, stock, onOffer, offerValue);

                    try {
                        applyImage(existing, image);
                    } catch (IOException e) {
                        return ResponseEntity.internalServerError()
                                .body(Map.of("message", "Não foi possível ler a imagem enviada."));
                    }

                    return ResponseEntity.ok(productRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/image")
    public ResponseEntity<byte[]> getProductImage(@PathVariable Long id) {
        return productRepository.findById(id)
                .filter(product -> product.getImage() != null)
                .map(product -> {
                    MediaType mediaType = MediaType.APPLICATION_OCTET_STREAM;

                    if (product.getImageContentType() != null) {
                        try {
                            mediaType = MediaType.parseMediaType(product.getImageContentType());
                        } catch (Exception ignored) {
                        }
                    }

                    return ResponseEntity.ok()
                            .contentType(mediaType)
                            .cacheControl(CacheControl.maxAge(Duration.ofMinutes(10)).cachePublic())
                            .body(product.getImage());
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        if (!productRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        productRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private void applyFields(Product product, String productName, String description, BigDecimal value,
            String category, Integer stock, boolean onOffer, BigDecimal offerValue) {
        product.setProductName(productName);
        product.setDescription(description);
        product.setValue(value);
        product.setCategory(category);
        product.setStock(stock);
        product.setOnOffer(onOffer);
        product.setOfferValue(onOffer ? offerValue : null);
    }

    private void applyImage(Product product, MultipartFile image) throws IOException {
        if (image != null && !image.isEmpty()) {
            product.setImage(image.getBytes());
            product.setImageContentType(image.getContentType());
        }
    }

    private Map<String, String> validate(Product product, MultipartFile image) {
        Map<String, String> errors = new LinkedHashMap<>();

        for (ConstraintViolation<Product> violation : validator.validate(product)) {
            errors.putIfAbsent(jsonName(violation.getPropertyPath().toString()), violation.getMessage());
        }

        if (image != null && !image.isEmpty()) {
            if (image.getContentType() == null || !ALLOWED_IMAGE_TYPES.contains(image.getContentType())) {
                errors.put("image", "Formato de imagem inválido. Use JPEG, PNG ou WebP.");
            } else if (image.getSize() > MAX_IMAGE_BYTES) {
                errors.put("image", "A imagem deve ter no máximo 2 MB.");
            }
        }

        return errors;
    }

    private String jsonName(String property) {
        return switch (property) {
            case "productName" -> "product_name";
            case "offerValue", "offerValid" -> "offer_value";
            default -> property;
        };
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<Map<String, String>> handleTypeMismatch(MethodArgumentTypeMismatchException ex) {
        return ResponseEntity.badRequest()
                .body(Map.of(ex.getName(), "Valor inválido para este campo."));
    }
}
