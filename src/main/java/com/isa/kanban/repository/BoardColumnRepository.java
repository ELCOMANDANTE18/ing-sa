package com.isa.kanban.repository;

import com.isa.kanban.domain.BoardColumn;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

/**
 * Spring Data JPA repository for the BoardColumn entity.
 */
@Repository
public interface BoardColumnRepository extends JpaRepository<BoardColumn, Long> {
    @Query(
        "select count(other) = 0 from BoardColumn boardColumn join BoardColumn other " +
        "on other.board = boardColumn.board and other.position > boardColumn.position where boardColumn.id = :id"
    )
    boolean isLastColumn(@Param("id") Long id);

    default Optional<BoardColumn> findOneWithEagerRelationships(Long id) {
        return this.findOneWithToOneRelationships(id);
    }

    default List<BoardColumn> findAllWithEagerRelationships() {
        return this.findAllWithToOneRelationships();
    }

    default Page<BoardColumn> findAllWithEagerRelationships(Pageable pageable) {
        return this.findAllWithToOneRelationships(pageable);
    }

    @Query(
        value = "select boardColumn from BoardColumn boardColumn left join fetch boardColumn.board",
        countQuery = "select count(boardColumn) from BoardColumn boardColumn"
    )
    Page<BoardColumn> findAllWithToOneRelationships(Pageable pageable);

    @Query("select boardColumn from BoardColumn boardColumn left join fetch boardColumn.board")
    List<BoardColumn> findAllWithToOneRelationships();

    @Query("select boardColumn from BoardColumn boardColumn left join fetch boardColumn.board where boardColumn.id =:id")
    Optional<BoardColumn> findOneWithToOneRelationships(@Param("id") Long id);
}
