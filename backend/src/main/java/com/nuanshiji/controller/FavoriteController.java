package com.nuanshiji.controller;

import com.nuanshiji.common.Result;
import com.nuanshiji.service.FavoriteService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/favorite")
public class FavoriteController {
    
    @Autowired
    private FavoriteService favoriteService;
    
    /**
     * 切换收藏状态
     */
    @PostMapping("/toggle")
    public Result<String> toggleFavorite(
            @RequestParam String userId,
            @RequestParam Long recipeId) {
        try {
            String message = favoriteService.toggleFavorite(userId, recipeId);
            return Result.success(message, null);
        } catch (Exception e) {
            return Result.error("操作失败：" + e.getMessage());
        }
    }
    
    /**
     * 获取用户的收藏列表
     */
    @GetMapping
    public Result<List<Long>> getFavorites(@RequestParam String userId) {
        try {
            List<Long> favoriteIds = favoriteService.getFavoriteIds(userId);
            return Result.success(favoriteIds);
        } catch (Exception e) {
            return Result.error("获取收藏失败：" + e.getMessage());
        }
    }
}

