package com.nuanshiji.repository;

import com.nuanshiji.entity.Favorite;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface FavoriteRepository extends JpaRepository<Favorite, Long> {
    /**
     * 查询用户的所有收藏
     */
    List<Favorite> findByUserId(String userId);
    
    /**
     * 查询用户是否收藏了某菜谱
     */
    Optional<Favorite> findByUserIdAndRecipeId(String userId, Long recipeId);
    
    /**
     * 删除用户的收藏
     */
    void deleteByUserIdAndRecipeId(String userId, Long recipeId);
}

