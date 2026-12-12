package com.isa.kanban.repository;

import com.isa.kanban.domain.Board;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

/**
 * Spring Data JPA repository for the Board entity.
 */
@Repository
public interface BoardRepository extends JpaRepository<Board, Long> {
    @Query("select board from Board board where board.owner.login = ?#{authentication.name}")
    List<Board> findByOwnerIsCurrentUser();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select board from Board board where board.id = :id")
    Optional<Board> lockById(@Param("id") Long id);

    default Optional<Board> findOneWithEagerRelationships(Long id) {
        return this.findOneWithToOneRelationships(id);
    }

    default List<Board> findAllWithEagerRelationships() {
        return this.findAllWithToOneRelationships();
    }

    default Page<Board> findAllWithEagerRelationships(Pageable pageable) {
        return this.findAllWithToOneRelationships(pageable);
    }

    @Query(value = "select board from Board board left join fetch board.owner", countQuery = "select count(board) from Board board")
    Page<Board> findAllWithToOneRelationships(Pageable pageable);

    @Query("select board from Board board left join fetch board.owner")
    List<Board> findAllWithToOneRelationships();

    @Query("select board from Board board left join fetch board.owner where board.id =:id")
    Optional<Board> findOneWithToOneRelationships(@Param("id") Long id);
}
