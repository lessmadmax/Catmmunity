package com.catmu.community.service;

import com.catmu.community.dto.MyPageResponse;
import com.catmu.community.dto.PostListResponse;
import com.catmu.community.dto.UserInfo;
import com.catmu.community.entity.Like;
import com.catmu.community.entity.Post;
import com.catmu.community.entity.User;
import com.catmu.community.exception.CustomException;
import com.catmu.community.exception.ErrorCode;
import com.catmu.community.repository.CommentRepository;
import com.catmu.community.repository.LikeRepository;
import com.catmu.community.repository.PostRepository;
import com.catmu.community.repository.UserRepository;
import com.catmu.community.util.StorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PostRepository postRepository;
    private final LikeRepository likeRepository;
    private final CommentRepository commentRepository;
    private final StorageService storageService;

    @Transactional(readOnly = true)
    public UserInfo getMyInfo(String email) {
        User user = findUserByEmail(email);
        return UserInfo.from(user);
    }

    @Transactional
    public UserInfo updateMyInfo(String email, String nickname, MultipartFile profileImg) {
        User user = findUserByEmail(email);

        if (nickname != null && !nickname.equals(user.getNickname())) {
            if (userRepository.existsByNickname(nickname)) {
                throw new CustomException(ErrorCode.NICKNAME_DUPLICATE);
            }
            user.setNickname(nickname);
        }

        if (profileImg != null && !profileImg.isEmpty()) {
            String profileImgUrl = storageService.upload(profileImg);
            user.setProfileImg(profileImgUrl);
        }

        return UserInfo.from(user);
    }

    @Transactional(readOnly = true)
    public Page<PostListResponse> getMyPosts(String email, Pageable pageable) {
        User user = findUserByEmail(email);
        Page<Post> posts = postRepository.findByUserOrderByCreatedAtDesc(user, pageable);
        return posts.map(post -> PostListResponse.from(post, commentRepository.countByPostId(post.getId())));
    }

    @Transactional(readOnly = true)
    public Page<PostListResponse> getMyLikes(String email, Pageable pageable) {
        User user = findUserByEmail(email);
        Page<Like> likes = likeRepository.findByUserOrderByCreatedAtDesc(user, pageable);
        return likes.map(like -> {
            Post post = like.getPost();
            long commentCount = commentRepository.countByPostId(post.getId());
            return PostListResponse.from(post, commentCount);
        });
    }

    @Transactional(readOnly = true)
    public MyPageResponse getMyPage(String email, Pageable recentPostsPageable) {
        User user = findUserByEmail(email);

        long myPostCount = postRepository.countByUser(user);
        long myLikeCount = likeRepository.countByUser(user);

        Page<Post> recentPostsPage = postRepository.findByUserOrderByCreatedAtDesc(user, recentPostsPageable);
        List<PostListResponse> recentPosts = recentPostsPage.getContent().stream()
                .map(post -> PostListResponse.from(post, commentRepository.countByPostId(post.getId())))
                .collect(Collectors.toList());

        return MyPageResponse.builder()
                .user(UserInfo.from(user))
                .myPostCount(myPostCount)
                .myLikeCount(myLikeCount)
                .recentPosts(recentPosts)
                .build();
    }

    public User findUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));
    }

    public User findUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));
    }
}
