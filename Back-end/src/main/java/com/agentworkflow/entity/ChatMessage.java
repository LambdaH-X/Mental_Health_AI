package com.agentworkflow.entity;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import java.util.Date;

@Data
public class ChatMessage {
    private Long id;
    private Long sessionId;
    private Integer senderType;
    private String content;
    private String contentType;
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss", timezone = "Asia/Shanghai")
    private Date createdAt;
    private Integer isDeleted;
}