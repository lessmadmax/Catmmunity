package com.catmu.community.service;

import com.catmu.community.dto.ReportRequest;
import com.catmu.community.dto.ReportResponse;
import com.catmu.community.entity.Comment;
import com.catmu.community.entity.Post;
import com.catmu.community.entity.Report;
import com.catmu.community.entity.User;
import com.catmu.community.exception.CustomException;
import com.catmu.community.exception.ErrorCode;
import com.catmu.community.repository.CommentRepository;
import com.catmu.community.repository.PostRepository;
import com.catmu.community.repository.ReportRepository;
import com.catmu.community.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final ReportRepository reportRepository;
    private final UserService userService;
    private final PostRepository postRepository;
    private final CommentRepository commentRepository;
    private final UserRepository userRepository;

    @Transactional
    public ReportResponse createReport(String reporterEmail, ReportRequest request) {
        User reporter = userService.findUserByEmail(reporterEmail);

        validateTarget(request.getTargetType(), request.getTargetId());

        Report report = Report.builder()
                .reporter(reporter)
                .targetType(request.getTargetType())
                .targetId(request.getTargetId())
                .reason(request.getReason())
                .status(Report.ReportStatus.PENDING)
                .build();

        report = reportRepository.save(report);
        return ReportResponse.from(report);
    }

    @Transactional(readOnly = true)
    public Page<ReportResponse> getReports(Report.ReportStatus status, Pageable pageable) {
        Page<Report> reports;
        if (status != null) {
            reports = reportRepository.findByStatusOrderByCreatedAtDesc(status, pageable);
        } else {
            reports = reportRepository.findAllByOrderByCreatedAtDesc(pageable);
        }
        return reports.map(ReportResponse::from);
    }

    @Transactional
    public ReportResponse resolveReport(Long reportId, String action) {
        Report report = findReportById(reportId);

        handleAction(report, action);

        report.setStatus(Report.ReportStatus.RESOLVED);
        report.setHandledAt(LocalDateTime.now());
        return ReportResponse.from(report);
    }

    @Transactional
    public ReportResponse rejectReport(Long reportId) {
        Report report = findReportById(reportId);
        report.setStatus(Report.ReportStatus.REJECTED);
        report.setHandledAt(LocalDateTime.now());
        return ReportResponse.from(report);
    }

    private void handleAction(Report report, String action) {
        switch (report.getTargetType()) {
            case POST -> {
                Post post = postRepository.findById(report.getTargetId())
                        .orElseThrow(() -> new CustomException(ErrorCode.POST_NOT_FOUND));
                if ("BLIND".equalsIgnoreCase(action) || action == null) {
                    post.setBlinded(true);
                }
            }
            case COMMENT -> {
                Comment comment = commentRepository.findById(report.getTargetId())
                        .orElseThrow(() -> new CustomException(ErrorCode.COMMENT_NOT_FOUND));
                if ("BLIND".equalsIgnoreCase(action) || action == null) {
                    comment.setBlinded(true);
                }
            }
            case USER -> {
                User user = userRepository.findById(report.getTargetId())
                        .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));
                if ("BAN".equalsIgnoreCase(action) || action == null) {
                    user.setStatus(User.UserStatus.BANNED);
                }
            }
        }
    }

    private void validateTarget(Report.TargetType targetType, Long targetId) {
        switch (targetType) {
            case POST -> postRepository.findById(targetId)
                    .orElseThrow(() -> new CustomException(ErrorCode.POST_NOT_FOUND));
            case COMMENT -> commentRepository.findById(targetId)
                    .orElseThrow(() -> new CustomException(ErrorCode.COMMENT_NOT_FOUND));
            case USER -> userRepository.findById(targetId)
                    .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));
        }
    }

    public Report findReportById(Long id) {
        return reportRepository.findById(id)
                .orElseThrow(() -> new CustomException(ErrorCode.REPORT_NOT_FOUND));
    }
}
