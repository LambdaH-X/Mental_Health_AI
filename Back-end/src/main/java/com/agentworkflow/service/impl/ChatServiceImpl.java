package com.agentworkflow.service.impl;

import com.agentworkflow.entity.ChatMessage;
import com.agentworkflow.entity.ChatSession;
import com.agentworkflow.mapper.ChatMapper;
import com.agentworkflow.service.ChatService;
import com.agentworkflow.utils.JwtService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.env.Environment;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import jakarta.servlet.http.HttpServletRequest;
import java.util.*;

/**
 * 聊天功能服务实现类
 */
@Service
public class ChatServiceImpl implements ChatService {

    private static final Logger logger = LoggerFactory.getLogger(ChatServiceImpl.class);

    @Autowired
    private ChatMapper chatMapper;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private Environment environment;

    // DeepSeek API配置
    @Value("${deepseek.api.key:}")
    private String deepSeekApiKey;

    @Value("${deepseek.api.url:https://api.deepseek.com/v1/chat/completions}")
    private String deepSeekApiUrl;

    // 心理医生人设描述
    private static final String PSYCHOLOGIST_PROMPT = "你是一位专业的心理医生，擅长倾听和理解用户的情绪问题。" +
            "请以温暖、专业、共情的方式回应用户，帮助他们缓解压力和困扰。" +
            "避免使用过于专业的术语，保持语言通俗易懂。";

    /**
     * 获取当前登录用户的ID
     * @return 当前用户ID
     */
    private Long getCurrentUserId() {
        try {
            // 从请求头中获取JWT令牌
            ServletRequestAttributes requestAttributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (requestAttributes != null) {
                HttpServletRequest request = requestAttributes.getRequest();
                String authHeader = request.getHeader("Authorization");
                if (authHeader != null && authHeader.startsWith("Bearer ")) {
                    String jwtToken = authHeader.substring(7);
                    // 从令牌中提取用户ID
                    Long userId = jwtService.getUserIdFromToken(jwtToken);
                    if (userId != null) {
                        return userId;
                    }
                }
            }

            // 如果无法从JWT令牌中获取用户ID，尝试从SecurityContext获取
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication != null && authentication.isAuthenticated() && !authentication.getName().equals("anonymousUser")) {
                // 为了调试，可以记录用户名
                System.out.println("当前认证用户: " + authentication.getName());
            }
        } catch (Exception e) {
            // 发生异常时记录日志，但不抛出异常
            System.err.println("获取用户ID时发生异常: " + e.getMessage());
        }

        // 默认返回1L作为测试用户ID
        return 1L;
    }

    @Override
    public ChatSession createSession() {
        Long userId = getCurrentUserId();
        ChatSession session = new ChatSession();
        session.setUserId(userId);
        session.setTitle("新会话");
        session.setStatus(1); // 1表示活跃状态
        session.setCreatedAt(new Date());
        session.setUpdatedAt(new Date());
        session.setIsDeleted(0);

        chatMapper.insertSession(session);
        return session;
    }

    @Override
    public List<ChatSession> getSessions() {
        Long userId = getCurrentUserId();
        return chatMapper.getSessionsByUserId(userId);
    }

    @Override
    public boolean deleteSession(Long id) {
        return chatMapper.deleteSession(id) > 0;
    }

    @Override
    public List<ChatMessage> getMessages(Long sessionId) {
        return chatMapper.getMessagesBySessionId(sessionId);
    }

    @Override
    public List<ChatMessage> sendMessage(Long sessionId, String content) {
        List<ChatMessage> messages = new ArrayList<>();
        Date now = new Date();

        // 保存用户消息
        ChatMessage userMessage = new ChatMessage();
        userMessage.setSessionId(sessionId);
        userMessage.setSenderType(1); // 1表示用户
        userMessage.setContent(content);
        userMessage.setContentType("text");
        userMessage.setCreatedAt(now);
        userMessage.setIsDeleted(0);
        chatMapper.insertMessage(userMessage);
        messages.add(userMessage);

        // 获取当前会话的所有历史消息
        List<ChatMessage> historyMessages = chatMapper.getMessagesBySessionId(sessionId);

        // 调用DeepSeek API获取AI回复
        String aiResponse = getAIResponse(historyMessages);

        // 保存AI回复
        ChatMessage aiMessage = new ChatMessage();
        aiMessage.setSessionId(sessionId);
        aiMessage.setSenderType(2); // 2表示AI
        aiMessage.setContent(aiResponse);
        aiMessage.setContentType("text");
        aiMessage.setCreatedAt(new Date());
        aiMessage.setIsDeleted(0);
        chatMapper.insertMessage(aiMessage);
        messages.add(aiMessage);

        // 更新会话最后消息时间，而不是标题
        // 会话标题只在创建时设置，避免用户误以为每次发送消息都创建新会话
        chatMapper.updateSessionLastMessageTime(sessionId);

        return messages;
    }

    /**
     * 调用DeepSeek API获取AI回复
     * @param historyMessages 历史消息列表
     * @return AI回复内容
     */
    private String getAIResponse(List<ChatMessage> historyMessages) {
        // 如果DeepSeek API密钥未配置，返回默认回复
        if (deepSeekApiKey == null || deepSeekApiKey.isEmpty()) {
            logger.warn("DeepSeek API密钥未配置，返回默认回复");
            return "您好！我是您的心理医生，很高兴能为您提供帮助。";
        }

        try {
            RestTemplate restTemplate = new RestTemplate();
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("Authorization", "Bearer " + deepSeekApiKey);

            // 构建请求体
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("model", "deepseek-chat");

            List<Map<String, Object>> messages = new ArrayList<>();

            // 添加系统人设
            Map<String, Object> systemMessage = new HashMap<>();
            systemMessage.put("role", "system");
            systemMessage.put("content", PSYCHOLOGIST_PROMPT);
            messages.add(systemMessage);

            // 添加历史消息
            for (ChatMessage message : historyMessages) {
                Map<String, Object> chatMessage = new HashMap<>();
                chatMessage.put("role", message.getSenderType() == 1 ? "user" : "assistant");
                chatMessage.put("content", message.getContent());
                messages.add(chatMessage);
            }

            requestBody.put("messages", messages);
            requestBody.put("temperature", 0.7);
            requestBody.put("max_tokens", 500);

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);
            ResponseEntity<String> response = restTemplate.exchange(deepSeekApiUrl, HttpMethod.POST, request, String.class);

            // 解析API响应
            ObjectMapper objectMapper = new ObjectMapper();
            Map<String, Object> responseBody = objectMapper.readValue(response.getBody(), Map.class);
            List<Map<String, Object>> choices = (List<Map<String, Object>>) responseBody.get("choices");
            Map<String, Object> choice = choices.get(0);
            Map<String, Object> message = (Map<String, Object>) choice.get("message");

            return (String) message.get("content");
        } catch (Exception e) {
            logger.error("调用DeepSeek API失败: " + e.getMessage());
            return "抱歉，我现在无法为您提供帮助，请稍后再试。";
        }
    }
}
