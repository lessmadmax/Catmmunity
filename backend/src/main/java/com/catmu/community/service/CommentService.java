package com.catmu.community.service;

import com.catmu.community.dto.CommentRequest;
import com.catmu.community.dto.CommentResponse;
import com.catmu.community.entity.Comment;
import com.catmu.community.entity.Post;
import com.catmu.community.entity.User;
import com.catmu.community.exception.CustomException;
import com.catmu.community.exception.ErrorCode;
import com.catmu.community.repository.CommentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CommentService {

    private final CommentRepository commentRepository;
    private final PostService postService;
    private final UserService userService;

    @Transactional(readOnly = true)
    public List<CommentResponse> getComments(Long postId) {
        List<Comment> comments = commentRepository.findByPostIdOrderByCreatedAtAsc(postId);
        return comments.stream()
                .map(CommentResponse::from)
                .collect(Collectors.toList());
    }

    @Transactional
    public CommentResponse createComment(Long postId, String email, CommentRequest request) {
        Post post = postService.findPostById(postId);
        User user = userService.findUserByEmail(email);

        Comment comment = Comment.builder()
                .post(post)
                .user(user)
                .content(request.getContent())
                .build();

        comment = commentRepository.save(comment);
        return CommentResponse.from(comment);
    }

    @Transactional
    public CommentResponse updateComment(Long commentId, String email, CommentRequest request) {
        Comment comment = findCommentById(commentId);
        User user = userService.findUserByEmail(email);

        checkPermission(comment, user);

        comment.setContent(request.getContent());
        return CommentResponse.from(comment);
    }

    @Transactional
    public void deleteComment(Long commentId, String email) {
        Comment comment = findCommentById(commentId);
        User user = userService.findUserByEmail(email);

        checkPermission(comment, user);

        commentRepository.delete(comment);
    }

    public Comment findCommentById(Long id) {
        return commentRepository.findById(id)
                .orElseThrow(() -> new CustomException(ErrorCode.COMMENT_NOT_FOUND));
    }

    private void checkPermission(Comment comment, User user) {
        if (!comment.getUser().getId().equals(user.getId()) && user.getRole() != User.Role.ADMIN) {
            throw new CustomException(ErrorCode.PERMISSION_DENIED);
        }
    }
}
