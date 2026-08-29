package com.catmu.community.dto;

import com.catmu.community.entity.Post;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PostListResponse {
    private Long id;
    private String title;
    private String writerNickname;
    private String writerProfileImg;
    private String imageUrl;
    private int likeCount;
    private int viewCount;
    private long commentCount;
    private LocalDateTime createdAt;

    public static PostListResponse from(Post post, long commentCount) {
        return PostListResponse.builder()
                .id(post.getId())
                .title(post.getTitle())
                .writerNickname(post.getUser().getNickname())
                .writerProfileImg(post.getUser().getProfileImg())
                .imageUrl(post.getImageUrl())
                .likeCount(post.getLikeCount())
                .viewCount(post.getViewCount())
                .commentCount(commentCount)
                .createdAt(post.getCreatedAt())
                .build();
    }
}
