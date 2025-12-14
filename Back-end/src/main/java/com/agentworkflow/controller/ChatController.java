package com.agentworkflow.controller;

import com.agentworkflow.entity.ChatMessage;
import com.agentworkflow.entity.ChatSession;
import com.agentworkflow.service.ChatService;
import com.agentworkflow.utils.ApiResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 聊天功能控制器
 */
@RestController
@RequestMapping("/api/chat")
public class ChatController {

    @Autowired
    private ChatService chatService;

    /**
     * 创建新会话
     * @return 新创建的会话
     */
    @PostMapping("/sessions")
    public ApiResponse createSession() {
        ChatSession session = chatService.createSession();
        return ApiResponse.success(session);
    }

    /**
     * 获取用户会话列表
     * @return 用户的所有会话
     */
    @GetMapping("/sessions")
    public ApiResponse getSessions() {
        List<ChatSession> sessions = chatService.getSessions();
        return ApiResponse.success(sessions);
    }

    /**
     * 删除会话
     * @param id 会话ID
     * @return 删除结果
     */
    @DeleteMapping("/sessions/{id}")
    public ApiResponse deleteSession(@PathVariable Long id) {
        boolean deleted = chatService.deleteSession(id);
        return ApiResponse.success(deleted);
    }

    /**
     * 获取会话消息列表
     * @param sessionId 会话ID
     * @return 会话的所有消息
     */
    @GetMapping("/sessions/{sessionId}/messages")
    public ApiResponse getMessages(@PathVariable Long sessionId) {
        List<ChatMessage> messages = chatService.getMessages(sessionId);
        return ApiResponse.success(messages);
    }

    /**
     * 发送消息
     * @param request 包含会话ID和消息内容的请求
     * @return 包含用户消息和AI回复的列表
     */
    @PostMapping("/send")
    public ApiResponse sendMessage(@RequestBody Map<String, Object> request) {
        try {
            // 验证会话ID是否存在
            if (request.get("sessionId") == null) {
                return ApiResponse.fail(400, "会话ID不能为空");
            }
            
            Long sessionId = Long.parseLong(request.get("sessionId").toString());
            String content = request.get("content").toString();
            
            // 验证会话是否存在且属于当前用户
            // 这里可以添加更多的验证逻辑，例如检查会话是否存在于数据库中
            
            List<ChatMessage> messages = chatService.sendMessage(sessionId, content);
            return ApiResponse.success(messages);
        } catch (NumberFormatException e) {
            return ApiResponse.fail(400, "无效的会话ID格式");
        } catch (Exception e) {
            return ApiResponse.fail(500, "发送消息失败: " + e.getMessage());
        }
    }
}
