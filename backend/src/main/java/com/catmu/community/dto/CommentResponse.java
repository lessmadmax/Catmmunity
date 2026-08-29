package com.catmu.community.dto;

import com.catmu.community.entity.Comment;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CommentResponse {
    private Long id;
    private Long writerId;
    private String writerNickname;
    private String writerProfileImg;
    private String content;
    private LocalDateTime createdAt;

    public static CommentResponse from(Comment comment) {
        return CommentResponse.builder()
                .id(comment.getId())
                .writerId(comment.getUser().getId())
                .writerNickname(comment.getUser().getNickname())
                .writerProfileImg(comment.getUser().getProfileImg())
                .content(comment.isBlinded() ? "블라인드 처리된 댓글입니다." : comment.getContent())
                .createdAt(comment.getCreatedAt())
                .build();
    }
}
