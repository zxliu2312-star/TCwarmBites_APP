package com.nuanshiji.controller;

import com.nuanshiji.common.Result;
import com.nuanshiji.dto.RecipeDTO;
import com.nuanshiji.service.RecipeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/recipe")
public class RecipeController {
    
    @Autowired
    private RecipeService recipeService;
    
    /**
     * 创建菜谱
     */
    @PostMapping("/create")
    public Result<RecipeDTO> createRecipe(
            @RequestParam String name,
            @RequestParam(required = false) String image,
            @RequestParam String ingredients,
            @RequestParam String steps,
            @RequestParam String creatorId) {
        try {
            RecipeDTO recipe = recipeService.createRecipe(name, image, ingredients, steps, creatorId);
            return Result.success("创建成功", recipe);
        } catch (Exception e) {
            return Result.error("创建失败：" + e.getMessage());
        }
    }
    
    /**
     * 根据ID获取菜谱
     */
    @GetMapping("/detail")
    public Result<RecipeDTO> getRecipe(@RequestParam Long id) {
        try {
            RecipeDTO recipe = recipeService.getRecipeById(id);
            return Result.success(recipe);
        } catch (Exception e) {
            return Result.error("获取失败：" + e.getMessage());
        }
    }
    
    /**
     * 获取用户的菜谱列表
     */
    @GetMapping("/list")
    public Result<Page<RecipeDTO>> getRecipesByCreator(
            @RequestParam String creatorId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            Page<RecipeDTO> recipes = recipeService.getRecipesByCreatorId(creatorId, page, size);
            return Result.success(recipes);
        } catch (Exception e) {
            return Result.error("获取失败：" + e.getMessage());
        }
    }
    
    /**
     * 搜索菜谱（按名称 + 标签）
     * @param name 可空，菜谱名称关键词
     * @param tags 可空，标签列表，多个标签用逗号分隔，如："家常菜,下饭"
     * @param page 页码，从0开始
     * @param size 每页条数
     */
    @GetMapping("/search")
    public Result<Page<RecipeDTO>> searchRecipes(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) List<String> tags,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            Page<RecipeDTO> recipes = recipeService.searchRecipes(name, tags, page, size);
            return Result.success(recipes);
        } catch (Exception e) {
            return Result.error("搜索失败：" + e.getMessage());
        }
    }
    
    /**
     * 点赞菜谱
     */
    @PostMapping("/like")
    public Result<RecipeDTO> likeRecipe(@RequestParam Long recipeId) {
        try {
            RecipeDTO recipe = recipeService.likeRecipe(recipeId);
            return Result.success("点赞成功", recipe);
        } catch (Exception e) {
            return Result.error("点赞失败：" + e.getMessage());
        }
    }
    
    /**
     * 删除菜谱
     */
    @DeleteMapping("/delete")
    public Result<String> deleteRecipe(
            @RequestParam Long recipeId,
            @RequestParam String creatorId) {
        try {
            recipeService.deleteRecipe(recipeId, creatorId);
            return Result.success("删除成功", null);
        } catch (Exception e) {
            return Result.error("删除失败：" + e.getMessage());
        }
    }
}


