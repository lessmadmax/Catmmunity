package com.catmu.community.service;

import com.catmu.community.dto.CommentResponse;
import com.catmu.community.dto.PostCreateRequest;
import com.catmu.community.dto.PostDetailResponse;
import com.catmu.community.dto.PostListResponse;
import com.catmu.community.entity.Comment;
import com.catmu.community.entity.Like;
import com.catmu.community.entity.Post;
import com.catmu.community.entity.User;
import com.catmu.community.exception.CustomException;
import com.catmu.community.exception.ErrorCode;
import com.catmu.community.repository.CommentRepository;
import com.catmu.community.repository.LikeRepository;
import com.catmu.community.repository.PostRepository;
import com.catmu.community.util.StorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PostService {

    private final PostRepository postRepository;
    private final CommentRepository commentRepository;
    private final LikeRepository likeRepository;
    private final UserService userService;
    private final StorageService storageService;

    @Transactional
    public PostDetailResponse createPost(String email, PostCreateRequest request, MultipartFile image) {
        User user = userService.findUserByEmail(email);

        String imageUrl = storageService.upload(image);

        Post post = Post.builder()
                .user(user)
                .title(request.getTitle())
                .content(request.getContent())
                .imageUrl(imageUrl)
                .build();

        post = postRepository.save(post);

        return PostDetailResponse.from(post, false, List.of());
    }

    @Transactional(readOnly = true)
    public Page<PostListResponse> getPostList(String keyword, Pageable pageable) {
        Page<Post> posts;
        if (keyword != null && !keyword.isBlank()) {
            posts = postRepository.findByIsBlindedFalseAndTitleContainingIgnoreCaseOrIsBlindedFalseAndContentContainingIgnoreCase(keyword, keyword, pageable);
        } else {
            posts = postRepository.findByIsBlindedFalse(pageable);
        }
        return posts.map(post -> PostListResponse.from(post, commentRepository.countByPostId(post.getId())));
    }

    @Transactional
    public PostDetailResponse getPostDetail(Long id, String currentUserEmail) {
        Post post = findPostById(id);

        if (post.isBlinded()) {
            throw new CustomException(ErrorCode.POST_NOT_FOUND);
        }

        post.setViewCount(post.getViewCount() + 1);

        boolean isLiked = false;
        if (currentUserEmail != null) {
            User currentUser = userService.findUserByEmail(currentUserEmail);
            isLiked = likeRepository.findByPostIdAndUserId(id, currentUser.getId()).isPresent();
        }

        List<Comment> comments = commentRepository.findByPostIdOrderByCreatedAtAsc(id);
        List<CommentResponse> commentResponses = comments.stream()
                .map(CommentResponse::from)
                .collect(Collectors.toList());

        return PostDetailResponse.from(post, isLiked, commentResponses);
    }

    @Transactional
    public PostDetailResponse updatePost(Long id, String email, PostCreateRequest request, MultipartFile image) {
        Post post = findPostById(id);
        User user = userService.findUserByEmail(email);

        checkPermission(post, user);

        if (request.getTitle() != null) {
            post.setTitle(request.getTitle());
        }
        if (request.getContent() != null) {
            post.setContent(request.getContent());
        }
        if (image != null && !image.isEmpty()) {
            String imageUrl = storageService.upload(image);
            post.setImageUrl(imageUrl);
        }

        List<Comment> comments = commentRepository.findByPostIdOrderByCreatedAtAsc(id);
        List<CommentResponse> commentResponses = comments.stream()
                .map(CommentResponse::from)
                .collect(Collectors.toList());

        boolean isLiked = likeRepository.findByPostIdAndUserId(id, user.getId()).isPresent();

        return PostDetailResponse.from(post, isLiked, commentResponses);
    }

    @Transactional
    public void deletePost(Long id, String email) {
        Post post = findPostById(id);
        User user = userService.findUserByEmail(email);

        checkPermission(post, user);

        commentRepository.deleteAll(commentRepository.findByPostIdOrderByCreatedAtAsc(id));
        postRepository.delete(post);
    }

    @Transactional
    public Map<String, Object> toggleLike(Long postId, String email) {
        Post post = findPostById(postId);
        User user = userService.findUserByEmail(email);

        var likeOpt = likeRepository.findByPostIdAndUserId(postId, user.getId());

        if (likeOpt.isPresent()) {
            likeRepository.delete(likeOpt.get());
            post.setLikeCount(Math.max(0, post.getLikeCount() - 1));
            return Map.of("isLiked", false, "likeCount", post.getLikeCount());
        } else {
            Like like = Like.builder()
                    .post(post)
                    .user(user)
                    .build();
            likeRepository.save(like);
            post.setLikeCount(post.getLikeCount() + 1);
            return Map.of("isLiked", true, "likeCount", post.getLikeCount());
        }
    }

    public Post findPostById(Long id) {
        return postRepository.findById(id)
                .orElseThrow(() -> new CustomException(ErrorCode.POST_NOT_FOUND));
    }

    private void checkPermission(Post post, User user) {
        if (!post.getUser().getId().equals(user.getId()) && user.getRole() != User.Role.ADMIN) {
            throw new CustomException(ErrorCode.PERMISSION_DENIED);
        }
    }
}
