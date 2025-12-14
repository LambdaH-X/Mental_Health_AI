package com.agentworkflow.service;

import com.agentworkflow.entity.ChatMessage;
import com.agentworkflow.entity.ChatSession;

import java.util.List;

/**
 * 聊天功能服务接口
 */
public interface ChatService {
    /**
     * 创建新会话
     * @return 新创建的会话
     */
    ChatSession createSession();

    /**
     * 获取用户会话列表
     * @return 用户的所有会话
     */
    List<ChatSession> getSessions();

    /**
     * 删除会话
     * @param id 会话ID
     * @return 是否删除成功
     */
    boolean deleteSession(Long id);

    /**
     * 获取会话消息列表
     * @param sessionId 会话ID
     * @return 会话的所有消息
     */
    List<ChatMessage> getMessages(Long sessionId);

    /**
     * 发送消息并获取AI回复
     * @param sessionId 会话ID
     * @param content 消息内容
     * @return 包含用户消息和AI回复的列表
     */
    List<ChatMessage> sendMessage(Long sessionId, String content);
}
