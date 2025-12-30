package com.nuanshiji.entity;

import lombok.Data;
import javax.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * 菜谱实体
 */
@Data
@Entity
@Table(name = "recipes")
public class Recipe {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, length = 100)
    private String name;  // 菜的名字
    
    @Column(length = 200)
    private String image;  // 图片URL
    
    @Column(columnDefinition = "TEXT")
    private String ingredients;  // 用料和用量（JSON格式存储）
    
    @Column(columnDefinition = "TEXT")
    private String steps;  // 步骤描述和步骤图（JSON格式存储）
    
    @Column(name = "creator_id", nullable = false)
    private String creatorId;  // 创建人ID
    
    @Column(name = "like_count", nullable = false)
    private Integer likeCount = 0;  // 点赞量
    
    @Column(name = "favorite_count", nullable = false)
    private Integer favoriteCount = 0;  // 收藏量

    @ElementCollection
    @CollectionTable(name = "recipe_tags", joinColumns = @JoinColumn(name = "recipe_id"))
    @Column(name = "tag")
    private List<String> tags = new ArrayList<>();  // 标签（用于筛选/过滤）
    
    @ElementCollection
    @CollectionTable(name = "recipe_homework_ids", joinColumns = @JoinColumn(name = "recipe_id"))
    @Column(name = "homework_id")
    private List<Long> homeworkIds = new ArrayList<>();  // 被交作业的ID表
    
    @Column(name = "homework_count", nullable = false)
    private Integer homeworkCount = 0;  // 被交作业的总数
    
    @ElementCollection
    @CollectionTable(name = "recipe_comment_ids", joinColumns = @JoinColumn(name = "recipe_id"))
    @Column(name = "comment_id")
    private List<Long> commentIds = new ArrayList<>();  // 被评论的ID表
    
    @Column(name = "comment_count", nullable = false)
    private Integer commentCount = 0;  // 被评论的总数
    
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

