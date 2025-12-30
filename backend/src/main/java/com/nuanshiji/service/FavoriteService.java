package com.nuanshiji.service;

import com.nuanshiji.entity.Favorite;
import com.nuanshiji.repository.FavoriteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class FavoriteService {
    
    @Autowired
    private FavoriteRepository favoriteRepository;
    
    @Autowired
    private com.nuanshiji.service.RecipeService recipeService;
    
    /**
     * 切换收藏状态
     */
    @Transactional
    public String toggleFavorite(String userId, Long recipeId) {
        return favoriteRepository.findByUserIdAndRecipeId(userId, recipeId)
            .map(favorite -> {
                favoriteRepository.delete(favorite);
                // 更新Recipe的收藏数
                recipeService.updateFavoriteCount(recipeId, false);
                return "已取消收藏";
            })
            .orElseGet(() -> {
                Favorite favorite = new Favorite();
                favorite.setUserId(userId);
                favorite.setRecipeId(recipeId);
                favoriteRepository.save(favorite);
                // 更新Recipe的收藏数
                recipeService.updateFavoriteCount(recipeId, true);
                return "已收藏";
            });
    }
    
    /**
     * 获取用户的收藏列表
     */
    public List<Long> getFavoriteIds(String userId) {
        List<Favorite> favorites = favoriteRepository.findByUserId(userId);
        return favorites.stream()
            .map(Favorite::getRecipeId)
            .collect(java.util.stream.Collectors.toList());
    }
    
    /**
     * 检查是否已收藏
     */
    public boolean isFavorited(String userId, Long recipeId) {
        return favoriteRepository.findByUserIdAndRecipeId(userId, recipeId).isPresent();
    }
}

