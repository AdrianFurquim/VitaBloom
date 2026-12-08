package vita.bloom.front.end.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Objects;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@Entity
@Table(name = "products")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonProperty("product_name")
    @NotBlank(message = "O nome do produto é obrigatório.")
    @Size(min = 2, max = 150, message = "O nome deve ter entre 2 e 150 caracteres.")
    @Column(name = "product_name", nullable = false, length = 150)
    private String productName;

    @Size(max = 2000, message = "A descrição deve ter no máximo 2000 caracteres.")
    @Column(columnDefinition = "TEXT")
    private String description;

    @NotNull(message = "O valor é obrigatório.")
    @DecimalMin(value = "0.01", message = "O valor deve ser maior que zero.")
    @Digits(integer = 8, fraction = 2, message = "O valor aceita até 8 dígitos e 2 casas decimais.")
    @Column(name = "price", nullable = false, precision = 10, scale = 2)
    private BigDecimal value;

    @Size(max = 60, message = "A categoria deve ter no máximo 60 caracteres.")
    @Column(length = 60)
    private String category;

    @NotNull(message = "O estoque é obrigatório.")
    @Min(value = 0, message = "O estoque não pode ser negativo.")
    @Column(nullable = false)
    private Integer stock = 0;

    @JsonProperty("on_offer")
    @Column(name = "on_offer", nullable = false)
    private boolean onOffer = false;

    @JsonProperty("offer_value")
    @DecimalMin(value = "0.01", message = "O valor da oferta deve ser maior que zero.")
    @Digits(integer = 8, fraction = 2, message = "O valor da oferta aceita até 8 dígitos e 2 casas decimais.")
    @Column(name = "offer_value", precision = 10, scale = 2)
    private BigDecimal offerValue;

    @JsonIgnore
    @Lob
    private byte[] image;

    @JsonIgnore
    @Column(name = "image_content_type", length = 50)
    private String imageContentType;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public Product() {
    }

    /**
     * @param productName      
     * @param description      
     * @param value            
     * @param category         
     * @param stock            
     * @param image            
     * @param imageContentType
     */
    public Product(String productName, String description, BigDecimal value,
            String category, Integer stock, byte[] image, String imageContentType) {
        setProductName(productName);
        this.description = description;
        this.value = value;
        this.category = category;
        this.stock = stock;
        this.image = image;
        this.imageContentType = imageContentType;
    }

    @JsonIgnore
    @AssertTrue(message = "Em oferta, informe um valor de oferta menor que o valor normal.")
    public boolean isOfferValid() {
        if (!onOffer) {
            return true;
        }
        if (offerValue == null || value == null) {
            return false;
        }
        return offerValue.compareTo(value) < 0;
    }

    @JsonProperty("final_value")
    public BigDecimal getFinalValue() {
        return onOffer && offerValue != null ? offerValue : value;
    }

    @JsonProperty("image_url")
    public String getImageUrl() {
        return id != null && imageContentType != null
                ? "/api/products/" + id + "/image"
                : null;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getProductName() {
        return productName;
    }

    public void setProductName(String productName) {
        this.productName = productName == null ? null : productName.trim();
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description == null ? null : description.trim();
    }

    public BigDecimal getValue() {
        return value;
    }

    public void setValue(BigDecimal value) {
        this.value = value;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = (category == null || category.isBlank()) ? null : category.trim();
    }

    public Integer getStock() {
        return stock;
    }

    public void setStock(Integer stock) {
        this.stock = stock;
    }

    public boolean isOnOffer() {
        return onOffer;
    }

    public void setOnOffer(boolean onOffer) {
        this.onOffer = onOffer;
    }

    public BigDecimal getOfferValue() {
        return offerValue;
    }

    public void setOfferValue(BigDecimal offerValue) {
        this.offerValue = offerValue;
    }

    public byte[] getImage() {
        return image;
    }

    public void setImage(byte[] image) {
        this.image = image;
    }

    public String getImageContentType() {
        return imageContentType;
    }

    public void setImageContentType(String imageContentType) {
        this.imageContentType = imageContentType;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof Product other)) {
            return false;
        }
        return id != null && Objects.equals(id, other.id);
    }

    @Override
    public int hashCode() {
        return getClass().hashCode();
    }

    @Override
    public String toString() {
        return "Product{id=" + id
                + ", productName='" + productName + '\''
                + ", value=" + value
                + ", category='" + category + '\''
                + ", stock=" + stock
                + ", onOffer=" + onOffer
                + ", offerValue=" + offerValue
                + ", imageContentType='" + imageContentType + '\''
                + '}';
    }
}