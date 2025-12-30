package com.nuanshiji.repository;

import com.nuanshiji.entity.Homework;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface HomeworkRepository extends JpaRepository<Homework, Long> {
    /**
     * 根据菜谱ID查询作业列表（按时间倒序）
     */
    Page<Homework> findByRecipeIdOrderByCreateTimeDesc(Long recipeId, Pageable pageable);
    
    /**
     * 根据菜谱ID查询所有作业
     */
    List<Homework> findByRecipeIdOrderByCreateTimeDesc(Long recipeId);
    
    /**
     * 根据用户ID查询作业列表
     */
    List<Homework> findByUserIdOrderByCreateTimeDesc(String userId);
}

