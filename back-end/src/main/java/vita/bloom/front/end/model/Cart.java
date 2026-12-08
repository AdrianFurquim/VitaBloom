package vita.bloom.front.end.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Objects;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.validation.constraints.Min;

/**
 * Um item do carrinho: "este usuário quer N unidades deste produto".
 * O carrinho de um usuário é o conjunto de linhas Cart dele.
 *
 * Observações:
 * - user e product são relacionamentos de verdade (chave estrangeira), então o
 *   banco impede item de usuário ou produto que não existe.
 * - A combinação (usuário, produto) é única: adicionar o mesmo produto de novo
 *   soma na quantidade em vez de criar outra linha.
 * - Esta entidade não é devolvida direto no JSON (o controller usa DTOs),
 *   para não expor dados do usuário dentro da resposta do carrinho.
 */
@Entity
@Table(
    name = "carts",
    uniqueConstraints = @UniqueConstraint(
        name = "uk_carts_user_product",
        columnNames = { "user_id", "product_id" }
    )
)
public class Cart {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Min(value = 1, message = "A quantidade deve ser de pelo menos 1.")
    @Column(nullable = false)
    private int quantity;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    /**
     * Construtor vazio exigido pelo JPA.
     */
    public Cart() {
    }

    /**
     * @param user     dono do carrinho
     * @param product  produto adicionado
     * @param quantity quantidade (mínimo 1)
     */
    public Cart(User user, Product product, int quantity) {
        this.user = user;
        this.product = product;
        this.quantity = quantity;
    }

    /** Valor unitário atual (considera oferta) vezes a quantidade. */
    public BigDecimal getSubtotal() {
        return product.getFinalValue().multiply(BigDecimal.valueOf(quantity));
    }

    // Getters e Setters ========================================================

    public Long getId() {
        return id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public Product getProduct() {
        return product;
    }

    public void setProduct(Product product) {
        this.product = product;
    }

    public int getQuantity() {
        return quantity;
    }

    public void setQuantity(int quantity) {
        this.quantity = quantity;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    // equals / hashCode / toString =============================================

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof Cart other)) {
            return false;
        }
        return id != null && Objects.equals(id, other.id);
    }

    @Override
    public int hashCode() {
        return getClass().hashCode();
    }

    /** Não toca em user/product de propósito (são lazy). */
    @Override
    public String toString() {
        return "Cart{id=" + id + ", quantity=" + quantity + '}';
    }
}