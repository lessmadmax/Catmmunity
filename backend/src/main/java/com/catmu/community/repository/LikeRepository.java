package com.catmu.community.repository;

import com.catmu.community.entity.Like;
import com.catmu.community.entity.Post;
import com.catmu.community.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface LikeRepository extends JpaRepository<Like, Long> {
    Optional<Like> findByPostIdAndUserId(Long postId, Long userId);
    void deleteByPostIdAndUserId(Long postId, Long userId);
    long countByPostId(Long postId);
    Page<Like> findByUserOrderByCreatedAtDesc(User user, Pageable pageable);
    long countByUser(User user);
}
