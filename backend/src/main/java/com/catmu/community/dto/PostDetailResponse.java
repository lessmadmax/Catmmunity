package com.catmu.community.dto;

import com.catmu.community.entity.Post;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PostDetailResponse {
    private Long id;
    private String title;
    private String content;
    private String imageUrl;
    private Long writerId;
    private String writerNickname;
    private String writerProfileImg;
    private int likeCount;
    private int viewCount;
    private boolean isLiked;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<CommentResponse> comments;

    public static PostDetailResponse from(Post post, boolean isLiked, List<CommentResponse> comments) {
        return PostDetailResponse.builder()
                .id(post.getId())
                .title(post.getTitle())
                .content(post.getContent())
                .imageUrl(post.getImageUrl())
                .writerId(post.getUser().getId())
                .writerNickname(post.getUser().getNickname())
                .writerProfileImg(post.getUser().getProfileImg())
                .likeCount(post.getLikeCount())
                .viewCount(post.getViewCount())
                .isLiked(isLiked)
                .createdAt(post.getCreatedAt())
                .updatedAt(post.getUpdatedAt())
                .comments(comments)
                .build();
    }
}
