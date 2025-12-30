package com.nuanshiji.controller;

import com.nuanshiji.common.Result;
import com.nuanshiji.dto.CommentDTO;
import com.nuanshiji.service.CommentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/comment")
public class CommentController {
    
    @Autowired
    private CommentService commentService;
    
    /**
     * 添加评论
     */
    @PostMapping("/add")
    public Result<CommentDTO> addComment(
            @RequestParam Long recipeId,
            @RequestParam String userId,
            @RequestParam(required = false) String imageUrl,
            @RequestParam String experience) {
        try {
            CommentDTO comment = commentService.addComment(recipeId, userId, imageUrl, experience);
            return Result.success("评论成功", comment);
        } catch (Exception e) {
            return Result.error("评论失败：" + e.getMessage());
        }
    }
    
    /**
     * 获取菜谱的评论列表
     */
    @GetMapping("/list")
    public Result<Page<CommentDTO>> getComments(
            @RequestParam Long recipeId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            Page<CommentDTO> comments = commentService.getCommentsByRecipeId(recipeId, page, size);
            return Result.success(comments);
        } catch (Exception e) {
            return Result.error("获取评论失败：" + e.getMessage());
        }
    }
    
    /**
     * 删除评论
     */
    @DeleteMapping("/delete")
    public Result<String> deleteComment(
            @RequestParam Long commentId,
            @RequestParam String userId) {
        try {
            commentService.deleteComment(commentId, userId);
            return Result.success("删除成功", null);
        } catch (Exception e) {
            return Result.error("删除失败：" + e.getMessage());
        }
    }
    
    /**
     * 统计评论数
     */
    @GetMapping("/count")
    public Result<Long> countComments(@RequestParam Long recipeId) {
        try {
            long count = commentService.countComments(recipeId);
            return Result.success(count);
        } catch (Exception e) {
            return Result.error("统计失败：" + e.getMessage());
        }
    }
    
    /**
     * 点赞评论
     */
    @PostMapping("/like")
    public Result<CommentDTO> likeComment(@RequestParam Long commentId) {
        try {
            CommentDTO comment = commentService.toggleLike(commentId);
            return Result.success("点赞成功", comment);
        } catch (Exception e) {
            return Result.error("点赞失败：" + e.getMessage());
        }
    }
}

