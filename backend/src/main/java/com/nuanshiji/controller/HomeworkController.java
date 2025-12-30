package com.nuanshiji.controller;

import com.nuanshiji.common.Result;
import com.nuanshiji.dto.HomeworkDTO;
import com.nuanshiji.service.HomeworkService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/homework")
public class HomeworkController {
    
    @Autowired
    private HomeworkService homeworkService;
    
    /**
     * 提交作业
     */
    @PostMapping("/submit")
    public Result<HomeworkDTO> submitHomework(
            @RequestParam Long recipeId,
            @RequestParam String userId,
            @RequestParam(required = false) String imageUrl,
            @RequestParam String experience,
            @RequestParam(required = false) String userAvatar,
            @RequestParam(required = false) String userName,
            @RequestParam(required = false) String location) {
        try {
            // 目前 Service 层 submitHomework 只接收 4 个参数（recipeId, userId, imageUrl, experience）
            // 如需保存头像/昵称/定位等信息，请先扩展 Homework 实体与 Service 方法签名。
            HomeworkDTO homework = homeworkService.submitHomework(recipeId, userId, imageUrl, experience);
            return Result.success("提交成功", homework);
        } catch (Exception e) {
            return Result.error("提交失败：" + e.getMessage());
        }
    }
    
    /**
     * 获取菜谱的作业列表
     */
    @GetMapping("/list")
    public Result<Page<HomeworkDTO>> getHomeworks(
            @RequestParam Long recipeId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            Page<HomeworkDTO> homeworks = homeworkService.getHomeworksByRecipeId(recipeId, page, size);
            return Result.success(homeworks);
        } catch (Exception e) {
            return Result.error("获取作业失败：" + e.getMessage());
        }
    }
    
    /**
     * 获取用户的所有作业
     */
    @GetMapping("/user")
    public Result<List<HomeworkDTO>> getUserHomeworks(@RequestParam String userId) {
        try {
            List<HomeworkDTO> homeworks = homeworkService.getHomeworksByUserId(userId);
            return Result.success(homeworks);
        } catch (Exception e) {
            return Result.error("获取作业失败：" + e.getMessage());
        }
    }
    
    /**
     * 删除作业
     */
    @DeleteMapping("/delete")
    public Result<String> deleteHomework(
            @RequestParam Long homeworkId,
            @RequestParam String userId) {
        try {
            homeworkService.deleteHomework(homeworkId, userId);
            return Result.success("删除成功", null);
        } catch (Exception e) {
            return Result.error("删除失败：" + e.getMessage());
        }
    }
    
    /**
     * 点赞作业
     */
    @PostMapping("/like")
    public Result<HomeworkDTO> likeHomework(@RequestParam Long homeworkId) {
        try {
            HomeworkDTO homework = homeworkService.toggleLike(homeworkId);
            return Result.success("点赞成功", homework);
        } catch (Exception e) {
            return Result.error("点赞失败：" + e.getMessage());
        }
    }
}

