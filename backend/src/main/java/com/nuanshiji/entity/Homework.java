package com.nuanshiji.entity;

import lombok.Data;
import javax.persistence.*;
import java.time.LocalDateTime;

/**
 * 交作业实体
 */
@Data
@Entity
@Table(name = "homeworks")
public class Homework {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "recipe_id", nullable = false)
    private Long recipeId;  // 菜谱ID
    
    @Column(nullable = false)
    private String userId;    // 用户ID
    
    @Column(length = 200)
    private String imageUrl;  // 成品图片URL（可存储云存储地址）
    
    @Column(nullable = false, length = 1000)
    private String experience; // 心得内容
    
    @Column(name = "like_count", nullable = false)
    private Integer likeCount = 0; // 点赞量
    
    @Column(name = "create_time", nullable = false)
    private LocalDateTime createTime;
    
    @Column(name = "update_time")
    private LocalDateTime updateTime;
    
    @PrePersist
    protected void onCreate() {
        createTime = LocalDateTime.now();
        updateTime = LocalDateTime.now();
    }
    
    @PreUpdate
    protected void onUpdate() {
        updateTime = LocalDateTime.now();
    }
}

