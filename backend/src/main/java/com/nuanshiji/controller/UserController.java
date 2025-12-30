package com.nuanshiji.controller;

import com.nuanshiji.common.Result;
import com.nuanshiji.dto.UserDTO;
import com.nuanshiji.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/user")
public class UserController {
    
    @Autowired
    private UserService userService;
    
    /**
     * 创建或更新用户
     */
    @PostMapping("/create")
    public Result<UserDTO> createOrUpdateUser(
            @RequestParam Long id,
            @RequestParam String username,
            @RequestParam(required = false) String avatar,
            @RequestParam(required = false) String signature,
            @RequestParam(required = false) List<String> tags) {
        try {
            UserDTO user = userService.createOrUpdateUser(id, username, avatar, signature, tags);
            return Result.success("操作成功", user);
        } catch (Exception e) {
            return Result.error("操作失败：" + e.getMessage());
        }
    }
    
    /**
     * 根据ID获取用户
     */
    @GetMapping("/detail")
    public Result<UserDTO> getUser(@RequestParam Long id) {
        try {
            UserDTO user = userService.getUserById(id);
            return Result.success(user);
        } catch (Exception e) {
            return Result.error("获取失败：" + e.getMessage());
        }
    }
    
    /**
     * 根据用户名获取用户
     */
    @GetMapping("/by-username")
    public Result<UserDTO> getUserByUsername(@RequestParam String username) {
        try {
            UserDTO user = userService.getUserByUsername(username);
            return Result.success(user);
        } catch (Exception e) {
            return Result.error("获取失败：" + e.getMessage());
        }
    }
    
    /**
     * 关注/取消关注用户
     */
    @PostMapping("/follow")
    public Result<UserDTO> toggleFollow(
            @RequestParam Long userId,
            @RequestParam Long targetUserId) {
        try {
            UserDTO user = userService.toggleFollow(userId, targetUserId);
            return Result.success("操作成功", user);
        } catch (Exception e) {
            return Result.error("操作失败：" + e.getMessage());
        }
    }
    
    /**
     * 更新用户标签
     */
    @PostMapping("/update-tags")
    public Result<UserDTO> updateTags(
            @RequestParam Long userId,
            @RequestParam List<String> tags) {
        try {
            UserDTO user = userService.updateTags(userId, tags);
            return Result.success("更新成功", user);
        } catch (Exception e) {
            return Result.error("更新失败：" + e.getMessage());
        }
    }
}



