package com.nuanshiji.service;

import com.nuanshiji.dto.RecipeDTO;
import com.nuanshiji.entity.Recipe;
import com.nuanshiji.entity.User;
import com.nuanshiji.repository.RecipeRepository;
import com.nuanshiji.repository.UserRepository;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class RecipeService {
    
    @Autowired
    private RecipeRepository recipeRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    /**
     * 创建菜谱
     */
    @Transactional
    @CacheEvict(cacheNames = "recipe_search", allEntries = true)
    public RecipeDTO createRecipe(String name, String image, String ingredients, 
                                   String steps, String creatorId) {
        Recipe recipe = new Recipe();
        recipe.setName(name);
        recipe.setImage(image);
        recipe.setIngredients(ingredients);
        recipe.setSteps(steps);
        recipe.setCreatorId(creatorId);
        recipe.setLikeCount(0);
        recipe.setFavoriteCount(0);
        recipe.setHomeworkCount(0);
        recipe.setCommentCount(0);
        
        Recipe saved = recipeRepository.save(recipe);
        
        // 更新User的菜谱关联
        updateUserRecipeRelation(creatorId, saved.getId(), true);
        
        return convertToDTO(saved);
    }
    
    /**
     * 根据ID获取菜谱
     */
    public RecipeDTO getRecipeById(Long id) {
        Recipe recipe = recipeRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("菜谱不存在"));
        return convertToDTO(recipe);
    }
    
    /**
     * 获取用户的菜谱列表
     */
    public List<RecipeDTO> getRecipesByCreatorId(String creatorId) {
        List<Recipe> recipes = recipeRepository.findByCreatorIdOrderByCreateTimeDesc(creatorId);
        return recipes.stream().map(this::convertToDTO).collect(Collectors.toList());
    }
    
    /**
     * 获取用户的菜谱列表（分页）
     */
    public Page<RecipeDTO> getRecipesByCreatorId(String creatorId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Recipe> recipes = recipeRepository.findByCreatorIdOrderByCreateTimeDesc(creatorId, pageable);
        return recipes.map(this::convertToDTO);
    }
    
    /**
     * 搜索菜谱（按名称，可空）+ tags（可空）
     * - name 为空：不过滤名称
     * - tags 为空/空数组：不过滤标签
     *
     * 缓存策略：按查询条件缓存分页结果；当有创建/删除/点赞/收藏变更时清理缓存。
     */
    @Cacheable(
            cacheNames = "recipe_search",
            key = "T(java.util.Objects).toString(#name,'') + '|' + T(java.util.Objects).toString(#tags,'') + '|' + #page + '|' + #size"
    )
    public Page<RecipeDTO> searchRecipes(String name, List<String> tags, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);

        // 关键：tags 为空时必须传 null，否则 JPQL 条件 t IN :tags 会变成 IN () 导致错误
        List<String> tagParam = (tags == null || tags.isEmpty()) ? null : tags;
        String nameParam = (name == null || name.trim().isEmpty()) ? null : name.trim();

        Page<Recipe> recipes = recipeRepository.searchByNameAndTags(nameParam, tagParam, pageable);
        return recipes.map(this::convertToDTO);
    }
    
    /**
     * 点赞菜谱
     */
    @Transactional
    public RecipeDTO likeRecipe(Long recipeId) {
        Recipe recipe = recipeRepository.findById(recipeId)
            .orElseThrow(() -> new RuntimeException("菜谱不存在"));
        recipe.setLikeCount(recipe.getLikeCount() + 1);
        Recipe saved = recipeRepository.save(recipe);
        return convertToDTO(saved);
    }
    
    /**
     * 更新收藏数（由FavoriteService调用）
     */
    @Transactional
    public void updateFavoriteCount(Long recipeId, boolean add) {
        Recipe recipe = recipeRepository.findById(recipeId).orElse(null);
        if (recipe != null) {
            if (add) {
                recipe.setFavoriteCount(recipe.getFavoriteCount() + 1);
            } else {
                recipe.setFavoriteCount(Math.max(0, recipe.getFavoriteCount() - 1));
            }
            recipeRepository.save(recipe);
        }
    }
    
    /**
     * 删除菜谱
     */
    @Transactional
    public void deleteRecipe(Long recipeId, String creatorId) {
        Recipe recipe = recipeRepository.findById(recipeId)
            .orElseThrow(() -> new RuntimeException("菜谱不存在"));
        
        if (!recipe.getCreatorId().equals(creatorId)) {
            throw new RuntimeException("无权删除此菜谱");
        }
        
        // 更新User的菜谱关联
        updateUserRecipeRelation(creatorId, recipeId, false);
        
        recipeRepository.delete(recipe);
    }
    
    /**
     * 更新User的菜谱关联
     */
    private void updateUserRecipeRelation(String userId, Long recipeId, boolean add) {
        try {
            Long userLongId = Long.parseLong(userId);
            User user = userRepository.findById(userLongId).orElse(null);
            if (user != null) {
                if (add) {
                    if (!user.getCreatedRecipeIds().contains(recipeId)) {
                        user.getCreatedRecipeIds().add(recipeId);
                    }
                } else {
                    user.getCreatedRecipeIds().remove(recipeId);
                }
                userRepository.save(user);
            }
        } catch (NumberFormatException e) {
            // userId不是Long类型，可能是其他标识符，暂时跳过User关联更新
        }
    }
    
    private RecipeDTO convertToDTO(Recipe recipe) {
        RecipeDTO dto = new RecipeDTO();
        BeanUtils.copyProperties(recipe, dto);
        return dto;
    }
}



