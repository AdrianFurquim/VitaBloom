package vita.bloom.front.end.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import vita.bloom.front.end.model.Product;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByOnOfferTrue();

    @Query("""
            SELECT p FROM Product p
            WHERE LOWER(p.productName) LIKE LOWER(CONCAT('%', :search, '%'))
              AND (:category = '' OR LOWER(p.category) = LOWER(:category))
            ORDER BY p.productName
            """)
    List<Product> filter(@Param("search") String search, @Param("category") String category);
}
