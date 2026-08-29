package com.catmu.community.controller;

import com.catmu.community.dto.ApiResponse;
import com.catmu.community.dto.CommentRequest;
import com.catmu.community.dto.CommentResponse;
import com.catmu.community.service.CommentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class CommentController {

    private final CommentService commentService;

    @GetMapping("/posts/{postId}/comments")
    public ApiResponse<List<CommentResponse>> getComments(@PathVariable Long postId) {
        return ApiResponse.success(commentService.getComments(postId));
    }

    @PostMapping("/posts/{postId}/comments")
    public ApiResponse<CommentResponse> createComment(
            @PathVariable Long postId,
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody CommentRequest request) {
        return ApiResponse.success("댓글 작성 성공",
                commentService.createComment(postId, userDetails.getUsername(), request));
    }

    @PutMapping("/comments/{id}")
    public ApiResponse<CommentResponse> updateComment(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody CommentRequest request) {
        return ApiResponse.success("댓글 수정 성공",
                commentService.updateComment(id, userDetails.getUsername(), request));
    }

    @DeleteMapping("/comments/{id}")
    public ApiResponse<Void> deleteComment(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        commentService.deleteComment(id, userDetails.getUsername());
        return ApiResponse.success("댓글 삭제 성공", null);
    }
}
