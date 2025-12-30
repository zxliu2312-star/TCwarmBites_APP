package com.nuanshiji.service;

import com.nuanshiji.dto.HomeworkDTO;
import com.nuanshiji.entity.Homework;
import com.nuanshiji.entity.Recipe;
import com.nuanshiji.entity.User;
import com.nuanshiji.repository.HomeworkRepository;
import com.nuanshiji.repository.RecipeRepository;
import com.nuanshiji.repository.UserRepository;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class HomeworkService {
    
    @Autowired
    private HomeworkRepository homeworkRepository;
    
    @Autowired
    private RecipeRepository recipeRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    /**
     * 提交作业
     */
    @Transactional
    public HomeworkDTO submitHomework(Long recipeId, String userId, String imageUrl, String experience) {
        Homework homework = new Homework();
        homework.setRecipeId(recipeId);
        homework.setUserId(userId);
        homework.setImageUrl(imageUrl);
        homework.setExperience(experience);
        homework.setLikeCount(0);
        
        Homework saved = homeworkRepository.save(homework);
        
        // 更新Recipe的作业关联
        updateRecipeHomeworkRelation(recipeId, saved.getId(), true);
        
        // 更新User的作业关联
        updateUserHomeworkRelation(userId, saved.getId(), true);
        
        return convertToDTO(saved);
    }
    
    /**
     * 点赞/取消点赞作业
     */
    @Transactional
    public HomeworkDTO toggleLike(Long homeworkId) {
        Homework homework = homeworkRepository.findById(homeworkId)
            .orElseThrow(() -> new RuntimeException("作业不存在"));
        
        // 这里简化处理，实际应该记录点赞用户，避免重复点赞
        homework.setLikeCount(homework.getLikeCount() + 1);
        Homework saved = homeworkRepository.save(homework);
        return convertToDTO(saved);
    }
    
    /**
     * 获取菜谱的作业列表（分页）
     */
    public Page<HomeworkDTO> getHomeworksByRecipeId(Long recipeId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Homework> homeworks = homeworkRepository.findByRecipeIdOrderByCreateTimeDesc(recipeId, pageable);
        return homeworks.map(this::convertToDTO);
    }
    
    /**
     * 获取菜谱的所有作业
     */
    public List<HomeworkDTO> getAllHomeworksByRecipeId(Long recipeId) {
        List<Homework> homeworks = homeworkRepository.findByRecipeIdOrderByCreateTimeDesc(recipeId);
        return homeworks.stream().map(this::convertToDTO).collect(Collectors.toList());
    }
    
    /**
     * 获取用户的作业列表
     */
    public List<HomeworkDTO> getHomeworksByUserId(String userId) {
        List<Homework> homeworks = homeworkRepository.findByUserIdOrderByCreateTimeDesc(userId);
        return homeworks.stream().map(this::convertToDTO).collect(Collectors.toList());
    }
    
    /**
     * 删除作业
     */
    @Transactional
    public void deleteHomework(Long homeworkId, String userId) {
        Homework homework = homeworkRepository.findById(homeworkId)
            .orElseThrow(() -> new RuntimeException("作业不存在"));
        
        // 只能删除自己的作业
        if (!homework.getUserId().equals(userId)) {
            throw new RuntimeException("无权删除此作业");
        }
        
        // 更新Recipe的作业关联
        updateRecipeHomeworkRelation(homework.getRecipeId(), homeworkId, false);
        
        // 更新User的作业关联
        updateUserHomeworkRelation(userId, homeworkId, false);
        
        homeworkRepository.delete(homework);
    }
    
    /**
     * 更新Recipe的作业关联
     */
    private void updateRecipeHomeworkRelation(Long recipeId, Long homeworkId, boolean add) {
        Recipe recipe = recipeRepository.findById(recipeId).orElse(null);
        if (recipe != null) {
            if (add) {
                if (!recipe.getHomeworkIds().contains(homeworkId)) {
                    recipe.getHomeworkIds().add(homeworkId);
                    recipe.setHomeworkCount(recipe.getHomeworkCount() + 1);
                }
            } else {
                recipe.getHomeworkIds().remove(homeworkId);
                recipe.setHomeworkCount(Math.max(0, recipe.getHomeworkCount() - 1));
            }
            recipeRepository.save(recipe);
        }
    }
    
    /**
     * 更新User的作业关联
     */
    private void updateUserHomeworkRelation(String userId, Long homeworkId, boolean add) {
        // 注意：这里userId是String类型，需要找到对应的User实体
        // 如果userId就是User的id（Long转String），需要转换
        try {
            Long userLongId = Long.parseLong(userId);
            User user = userRepository.findById(userLongId).orElse(null);
            if (user != null) {
                if (add) {
                    if (!user.getHomeworkIds().contains(homeworkId)) {
                        user.getHomeworkIds().add(homeworkId);
                    }
                } else {
                    user.getHomeworkIds().remove(homeworkId);
                }
                userRepository.save(user);
            }
        } catch (NumberFormatException e) {
            // userId不是Long类型，可能是其他标识符，暂时跳过User关联更新
        }
    }
    
    private HomeworkDTO convertToDTO(Homework homework) {
        HomeworkDTO dto = new HomeworkDTO();
        BeanUtils.copyProperties(homework, dto);
        return dto;
    }
}

