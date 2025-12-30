package com.nuanshiji.service;

import com.nuanshiji.dto.UserDTO;
import com.nuanshiji.entity.User;
import com.nuanshiji.repository.UserRepository;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UserService {
    
    @Autowired
    private UserRepository userRepository;
    
    /**
     * 创建或更新用户
     */
    @Transactional
    public UserDTO createOrUpdateUser(Long id, String username, String avatar, String signature, List<String> tags) {
        User user = userRepository.findById(id).orElse(new User());
        user.setId(id);
        user.setUsername(username);
        user.setAvatar(avatar);
        user.setSignature(signature);
        if (tags != null) {
            user.setTags(tags);
        }
        
        User saved = userRepository.save(user);
        return convertToDTO(saved);
    }
    
    /**
     * 根据ID获取用户
     */
    public UserDTO getUserById(Long id) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("用户不存在"));
        return convertToDTO(user);
    }
    
    /**
     * 根据用户名获取用户
     */
    public UserDTO getUserByUsername(String username) {
        User user = userRepository.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("用户不存在"));
        return convertToDTO(user);
    }
    
    /**
     * 关注/取消关注用户
     */
    @Transactional
    public UserDTO toggleFollow(Long userId, Long targetUserId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("用户不存在"));
        User targetUser = userRepository.findById(targetUserId)
            .orElseThrow(() -> new RuntimeException("目标用户不存在"));
        
        if (user.getFollowingIds().contains(targetUserId)) {
            // 取消关注
            user.getFollowingIds().remove(targetUserId);
            targetUser.getFollowedIds().remove(userId);
        } else {
            // 关注
            if (!user.getFollowingIds().contains(targetUserId)) {
                user.getFollowingIds().add(targetUserId);
            }
            if (!targetUser.getFollowedIds().contains(userId)) {
                targetUser.getFollowedIds().add(userId);
            }
        }
        
        userRepository.save(user);
        userRepository.save(targetUser);
        return convertToDTO(user);
    }
    
    /**
     * 更新用户标签
     */
    @Transactional
    public UserDTO updateTags(Long userId, List<String> tags) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("用户不存在"));
        user.setTags(tags);
        User saved = userRepository.save(user);
        return convertToDTO(saved);
    }
    
    private UserDTO convertToDTO(User user) {
        UserDTO dto = new UserDTO();
        BeanUtils.copyProperties(user, dto);
        return dto;
    }
}



