package com.nuanshiji.repository;

import com.nuanshiji.entity.Comment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CommentRepository extends JpaRepository<Comment, Long> {
    /**
     * 根据菜谱ID查询评论列表（按时间倒序）
     */
    Page<Comment> findByRecipeIdOrderByCreateTimeDesc(Long recipeId, Pageable pageable);
    
    /**
     * 根据菜谱ID查询所有评论
     */
    List<Comment> findByRecipeIdOrderByCreateTimeDesc(Long recipeId);
    
    /**
     * 统计某菜谱的评论数
     */
    long countByRecipeId(Long recipeId);
}

