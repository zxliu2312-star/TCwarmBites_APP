package com.nuanshiji.service;

import com.nuanshiji.dto.CommentDTO;
import com.nuanshiji.entity.Comment;
import com.nuanshiji.entity.Recipe;
import com.nuanshiji.entity.User;
import com.nuanshiji.repository.CommentRepository;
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
public class CommentService {
    
    @Autowired
    private CommentRepository commentRepository;
    
    @Autowired
    private RecipeRepository recipeRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    /**
     * 添加评论
     */
    @Transactional
    public CommentDTO addComment(Long recipeId, String userId, String imageUrl, String experience) {
        Comment comment = new Comment();
        comment.setRecipeId(recipeId);
        comment.setUserId(userId);
        comment.setImageUrl(imageUrl);
        comment.setExperience(experience);
        comment.setLikeCount(0);
        
        Comment saved = commentRepository.save(comment);
        
        // 更新Recipe的评论关联
        updateRecipeCommentRelation(recipeId, saved.getId(), true);
        
        // 更新User的评论关联
        updateUserCommentRelation(userId, saved.getId(), true);
        
        return convertToDTO(saved);
    }
    
    /**
     * 点赞/取消点赞评论
     */
    @Transactional
    public CommentDTO toggleLike(Long commentId) {
        Comment comment = commentRepository.findById(commentId)
            .orElseThrow(() -> new RuntimeException("评论不存在"));
        
        // 这里简化处理，实际应该记录点赞用户，避免重复点赞
        comment.setLikeCount(comment.getLikeCount() + 1);
        Comment saved = commentRepository.save(comment);
        return convertToDTO(saved);
    }
    
    /**
     * 获取菜谱的评论列表（分页）
     */
    public Page<CommentDTO> getCommentsByRecipeId(Long recipeId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Comment> comments = commentRepository.findByRecipeIdOrderByCreateTimeDesc(recipeId, pageable);
        return comments.map(this::convertToDTO);
    }
    
    /**
     * 获取菜谱的所有评论
     */
    public List<CommentDTO> getAllCommentsByRecipeId(Long recipeId) {
        List<Comment> comments = commentRepository.findByRecipeIdOrderByCreateTimeDesc(recipeId);
        return comments.stream().map(this::convertToDTO).collect(Collectors.toList());
    }
    
    /**
     * 删除评论
     */
    @Transactional
    public void deleteComment(Long commentId, String userId) {
        Comment comment = commentRepository.findById(commentId)
            .orElseThrow(() -> new RuntimeException("评论不存在"));
        
        // 只能删除自己的评论
        if (!comment.getUserId().equals(userId)) {
            throw new RuntimeException("无权删除此评论");
        }
        
        // 更新Recipe的评论关联
        updateRecipeCommentRelation(comment.getRecipeId(), commentId, false);
        
        // 更新User的评论关联
        updateUserCommentRelation(userId, commentId, false);
        
        commentRepository.delete(comment);
    }
    
    /**
     * 统计评论数
     */
    public long countComments(Long recipeId) {
        return commentRepository.countByRecipeId(recipeId);
    }
    
    /**
     * 更新Recipe的评论关联
     */
    private void updateRecipeCommentRelation(Long recipeId, Long commentId, boolean add) {
        Recipe recipe = recipeRepository.findById(recipeId).orElse(null);
        if (recipe != null) {
            if (add) {
                if (!recipe.getCommentIds().contains(commentId)) {
                    recipe.getCommentIds().add(commentId);
                    recipe.setCommentCount(recipe.getCommentCount() + 1);
                }
            } else {
                recipe.getCommentIds().remove(commentId);
                recipe.setCommentCount(Math.max(0, recipe.getCommentCount() - 1));
            }
            recipeRepository.save(recipe);
        }
    }
    
    /**
     * 更新User的评论关联
     */
    private void updateUserCommentRelation(String userId, Long commentId, boolean add) {
        try {
            Long userLongId = Long.parseLong(userId);
            User user = userRepository.findById(userLongId).orElse(null);
            if (user != null) {
                if (add) {
                    if (!user.getCommentIds().contains(commentId)) {
                        user.getCommentIds().add(commentId);
                    }
                } else {
                    user.getCommentIds().remove(commentId);
                }
                userRepository.save(user);
            }
        } catch (NumberFormatException e) {
            // userId不是Long类型，可能是其他标识符，暂时跳过User关联更新
        }
    }
    
    private CommentDTO convertToDTO(Comment comment) {
        CommentDTO dto = new CommentDTO();
        BeanUtils.copyProperties(comment, dto);
        return dto;
    }
}

