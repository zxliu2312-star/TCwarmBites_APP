package com.nuanshiji.dto;

import lombok.Data;
import java.time.LocalDateTime;

/**
 * 评论DTO
 */
@Data
public class CommentDTO {
    private Long id;
    private Long recipeId;
    private String userId;
    private String imageUrl;
    private String experience;
    private Integer likeCount;
    private LocalDateTime createTime;
}

