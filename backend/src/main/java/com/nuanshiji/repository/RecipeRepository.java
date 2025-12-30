package com.nuanshiji.repository;

import com.nuanshiji.entity.Recipe;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RecipeRepository extends JpaRepository<Recipe, Long> {
    /**
     * 根据创建人ID查询菜谱列表（按时间倒序）
     */
    List<Recipe> findByCreatorIdOrderByCreateTimeDesc(String creatorId);
    
    /**
     * 根据创建人ID查询菜谱列表（分页）
     */
    Page<Recipe> findByCreatorIdOrderByCreateTimeDesc(String creatorId, Pageable pageable);
    
    /**
     * 根据ID查询菜谱
     */
    Optional<Recipe> findById(Long id);
    
    /**
     * 根据名称模糊查询菜谱
     */
    List<Recipe> findByNameContainingOrderByCreateTimeDesc(String name);

    /**
     * 按名称（可空）+ tags（可空）查询菜谱（分页）
     * - name 为空：不过滤名称
     * - tags 为空/空数组：不过滤标签
     *
     * 说明：Recipe.tags 是 ElementCollection，会映射到表 recipe_tags(recipe_id, tag)
     */
    @Query("SELECT DISTINCT r FROM Recipe r LEFT JOIN r.tags t " +
            "WHERE (:name IS NULL OR :name = '' OR r.name LIKE %:name%) " +
            "AND (:tags IS NULL OR t IN :tags) " +
            "ORDER BY r.createTime DESC")
    Page<Recipe> searchByNameAndTags(
            @Param("name") String name,
            @Param("tags") List<String> tags,
            Pageable pageable
    );
}



