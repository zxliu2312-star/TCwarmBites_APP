package com.nuanshiji.entity;

import lombok.Data;
import javax.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * 用户实体
 */
@Data
@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, unique = true, length = 50)
    private String username;  // 用户名
    
    @Column(nullable = false, length = 100)
    private String password; // 密码
    
    @Column(length = 200)
    private String avatar;  // 用户头像URL
    
    @Column(length = 200)
    private String signature;  // 个性签名
    
    @ElementCollection
    @CollectionTable(name = "user_tags", joinColumns = @JoinColumn(name = "user_id"))
    @Column(name = "tag")
    private List<String> tags = new ArrayList<>();  // 个性化的分类标签
    
    @ElementCollection
    @CollectionTable(name = "user_followed_ids", joinColumns = @JoinColumn(name = "user_id"))
    @Column(name = "followed_id")
    private List<Long> followedIds = new ArrayList<>();  // 被关注的ID表
    
    @ElementCollection
    @CollectionTable(name = "user_following_ids", joinColumns = @JoinColumn(name = "user_id"))
    @Column(name = "following_id")
    private List<Long> followingIds = new ArrayList<>();  // 关注其他人的ID表
    
    @ElementCollection
    @CollectionTable(name = "user_created_recipe_ids", joinColumns = @JoinColumn(name = "user_id"))
    @Column(name = "recipe_id")
    private List<Long> createdRecipeIds = new ArrayList<>();  // 创建的菜谱的ID表
    
    @ElementCollection
    @CollectionTable(name = "user_comment_ids", joinColumns = @JoinColumn(name = "user_id"))
    @Column(name = "comment_id")
    private List<Long> commentIds = new ArrayList<>();  // 发表的评论的ID表
    
    @ElementCollection
    @CollectionTable(name = "user_homework_ids", joinColumns = @JoinColumn(name = "user_id"))
    @Column(name = "homework_id")
    private List<Long> homeworkIds = new ArrayList<>();  // 交的作业的ID表
    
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

