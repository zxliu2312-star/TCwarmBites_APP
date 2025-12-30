package com.nuanshiji.dto;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 菜谱DTO
 */
@Data
public class RecipeDTO {
    private Long id;
    private String name;
    private String image;
    private String ingredients;  // JSON格式的用料和用量
    private String steps;  // JSON格式的步骤描述和步骤图
    private String creatorId;
    private Integer likeCount;
    private Integer favoriteCount;
    private List<Long> homeworkIds;
    private Integer homeworkCount;
    private List<Long> commentIds;
    private Integer commentCount;
    private LocalDateTime createTime;
}



