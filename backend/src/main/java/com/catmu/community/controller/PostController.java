package com.catmu.community.controller;

import com.catmu.community.dto.ApiResponse;
import com.catmu.community.dto.PostCreateRequest;
import com.catmu.community.dto.PostDetailResponse;
import com.catmu.community.dto.PostListResponse;
import com.catmu.community.service.PostService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/posts")
@RequiredArgsConstructor
public class PostController {

    private final PostService postService;

    @GetMapping
    public ApiResponse<Page<PostListResponse>> getPostList(
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "latest") String sort) {
        Sort sortSpec = "popular".equalsIgnoreCase(sort)
                ? Sort.by(Sort.Order.desc("likeCount"), Sort.Order.desc("createdAt"))
                : Sort.by(Sort.Order.desc("createdAt"));
        Pageable pageable = PageRequest.of(page, size, sortSpec);
        return ApiResponse.success(postService.getPostList(keyword, pageable));
    }

    @GetMapping("/{id}")
    public ApiResponse<PostDetailResponse> getPostDetail(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        String currentUserEmail = userDetails != null ? userDetails.getUsername() : null;
        return ApiResponse.success(postService.getPostDetail(id, currentUserEmail));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<PostDetailResponse> createPost(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam @Valid String title,
            @RequestParam @Valid String content,
            @RequestPart(required = false) MultipartFile image) {
        PostCreateRequest request = new PostCreateRequest(title, content);
        return ApiResponse.success("게시글 작성 성공",
                postService.createPost(userDetails.getUsername(), request, image));
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<PostDetailResponse> updatePost(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String content,
            @RequestPart(required = false) MultipartFile image) {
        PostCreateRequest request = new PostCreateRequest(title, content);
        return ApiResponse.success("게시글 수정 성공",
                postService.updatePost(id, userDetails.getUsername(), request, image));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> deletePost(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        postService.deletePost(id, userDetails.getUsername());
        return ApiResponse.success("게시글 삭제 성공", null);
    }

    @PostMapping("/{id}/like")
    public ApiResponse<Map<String, Object>> toggleLike(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        Map<String, Object> result = postService.toggleLike(id, userDetails.getUsername());
        boolean isLiked = Boolean.TRUE.equals(result.get("isLiked"));
        return ApiResponse.success(isLiked ? "좋아요 추가" : "좋아요 취소", result);
    }
}
