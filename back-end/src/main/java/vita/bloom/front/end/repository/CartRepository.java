package vita.bloom.front.end.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import vita.bloom.front.end.model.Cart;

@Repository
public interface CartRepository extends JpaRepository<Cart, Long> {

    @EntityGraph(attributePaths = "product")
    List<Cart> findByUserIdOrderByCreatedAtAsc(String userId);

    @EntityGraph(attributePaths = "product")
    Optional<Cart> findByUserIdAndProductId(String userId, Long productId);

    @Modifying(clearAutomatically = true)
    @Query("DELETE FROM Cart c WHERE c.user.id = :userId")
    int deleteByUserId(@Param("userId") String userId);
}