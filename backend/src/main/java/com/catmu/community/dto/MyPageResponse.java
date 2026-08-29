package com.catmu.community.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MyPageResponse {
    private UserInfo user;
    private long myPostCount;
    private long myLikeCount;
    private List<PostListResponse> recentPosts;
}
