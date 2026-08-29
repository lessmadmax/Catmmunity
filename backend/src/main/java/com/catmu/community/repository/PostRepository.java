package com.catmu.community.repository;

import com.catmu.community.entity.Post;
import com.catmu.community.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PostRepository extends JpaRepository<Post, Long> {
    Page<Post> findByIsBlindedFalse(Pageable pageable);
    Page<Post> findByIsBlindedFalseOrderByCreatedAtDesc(Pageable pageable);
    Page<Post> findByIsBlindedFalseAndTitleContainingIgnoreCaseOrIsBlindedFalseAndContentContainingIgnoreCase(String titleKeyword, String contentKeyword, Pageable pageable);
    Page<Post> findByUserOrderByCreatedAtDesc(User user, Pageable pageable);
    long countByUser(User user);
}
