package com.catmu.community.controller;

import com.catmu.community.dto.ApiResponse;
import com.catmu.community.dto.MyPageResponse;
import com.catmu.community.dto.PostListResponse;
import com.catmu.community.dto.UserInfo;
import com.catmu.community.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public ApiResponse<UserInfo> getMyInfo(@AuthenticationPrincipal UserDetails userDetails) {
        return ApiResponse.success(userService.getMyInfo(userDetails.getUsername()));
    }

    @PatchMapping(value = "/me", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<UserInfo> updateMyInfo(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(required = false) String nickname,
            @RequestPart(required = false) MultipartFile profileImg) {
        return ApiResponse.success("내 정보 수정 성공",
                userService.updateMyInfo(userDetails.getUsername(), nickname, profileImg));
    }

    @GetMapping("/me/posts")
    public ApiResponse<Page<PostListResponse>> getMyPosts(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ApiResponse.success(userService.getMyPosts(userDetails.getUsername(), pageable));
    }

    @GetMapping("/me/likes")
    public ApiResponse<Page<PostListResponse>> getMyLikes(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ApiResponse.success(userService.getMyLikes(userDetails.getUsername(), pageable));
    }

    @GetMapping("/me/page")
    public ApiResponse<MyPageResponse> getMyPage(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "0") int recentPage,
            @RequestParam(defaultValue = "5") int recentSize) {
        Pageable recentPostsPageable = PageRequest.of(recentPage, recentSize);
        return ApiResponse.success(userService.getMyPage(userDetails.getUsername(), recentPostsPageable));
    }
}
