package com.nuanshiji.dto;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 用户DTO
 */
@Data
public class UserDTO {
    private Long id;
    private String username;
    private String avatar;
    private String signature;
    private List<String> tags;
    private List<Long> followedIds;  // 被关注的ID表
    private List<Long> followingIds;  // 关注其他人的ID表
    private List<Long> createdRecipeIds;  // 创建的菜谱的ID表
    private List<Long> commentIds;  // 发表的评论的ID表
    private List<Long> homeworkIds;  // 交的作业的ID表
    private LocalDateTime createTime;
}



