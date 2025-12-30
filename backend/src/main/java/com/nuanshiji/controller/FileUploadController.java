package com.nuanshiji.controller;

import com.nuanshiji.common.Result;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

/**
 * 文件上传控制器
 * 注意：生产环境建议使用云存储（如微信云存储、OSS等）
 */
@RestController
@RequestMapping("/api/upload")
public class FileUploadController {
    
    @Value("${file.upload.path:./uploads/}")
    private String uploadPath;
    
    /**
     * 上传图片
     */
    @PostMapping("/image")
    public Result<String> uploadImage(@RequestParam("file") MultipartFile file) {
        if (file == null || file.isEmpty()) {
            return Result.error("文件为空");
        }
        
        // 检查文件类型
        String originalFilename = file.getOriginalFilename();
        if (originalFilename == null) {
            return Result.error("文件名不能为空");
        }
        
        String extension = originalFilename.contains(".")
            ? originalFilename.substring(originalFilename.lastIndexOf(".")).toLowerCase()
            : ".jpg";
        
        // 只允许图片格式
        if (!extension.matches("\\.(jpg|jpeg|png|gif|bmp|webp)")) {
            return Result.error("只支持图片格式：jpg、jpeg、png、gif、bmp、webp");
        }
        
        // 检查文件大小（10MB）
        if (file.getSize() > 10 * 1024 * 1024) {
            return Result.error("文件大小不能超过10MB");
        }
        
        try {
            // 创建上传目录
            File uploadDir = new File(uploadPath);
            if (!uploadDir.exists()) {
                boolean created = uploadDir.mkdirs();
                if (!created) {
                    return Result.error("创建上传目录失败");
                }
            }
            
            // 生成唯一文件名
            String filename = UUID.randomUUID().toString() + extension;
            
            // 保存文件
            Path filePath = Paths.get(uploadPath + filename);
            Files.write(filePath, file.getBytes());
            
            // 返回文件URL（实际部署时需要配置域名）
            String fileUrl = "/uploads/" + filename;
            return Result.success("上传成功", fileUrl);
            
        } catch (IOException e) {
            e.printStackTrace();
            return Result.error("上传失败：" + e.getMessage());
        } catch (Exception e) {
            e.printStackTrace();
            return Result.error("上传失败：" + e.getMessage());
        }
    }
}

