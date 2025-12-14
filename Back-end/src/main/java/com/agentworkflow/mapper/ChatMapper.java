package com.agentworkflow.mapper;

import com.agentworkflow.entity.ChatMessage;
import com.agentworkflow.entity.ChatSession;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * 聊天功能数据访问接口
 */
@Mapper
public interface ChatMapper {
    /**
     * 创建新会话
     * @param session 会话对象
     */
    void insertSession(ChatSession session);

    /**
     * 获取用户的会话列表
     * @param userId 用户ID
     * @return 会话列表
     */
    List<ChatSession> getSessionsByUserId(@Param("userId") Long userId);

    /**
     * 删除会话
     * @param id 会话ID
     * @return 受影响的行数
     */
    int deleteSession(@Param("id") Long id);

    /**
     * 更新会话最后消息时间
     * @param id 会话ID
     * @return 受影响的行数
     */
    int updateSessionLastMessageTime(@Param("id") Long id);

    /**
     * 插入新消息
     * @param message 消息对象
     */
    void insertMessage(ChatMessage message);

    /**
     * 获取会话的消息列表
     * @param sessionId 会话ID
     * @return 消息列表
     */
    List<ChatMessage> getMessagesBySessionId(@Param("sessionId") Long sessionId);
}
