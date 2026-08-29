package com.catmu.community.controller;

import com.catmu.community.dto.ApiResponse;
import com.catmu.community.dto.ReportResponse;
import com.catmu.community.dto.ResolveReportRequest;
import com.catmu.community.entity.Report;
import com.catmu.community.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final ReportService reportService;

    @GetMapping("/reports")
    public ApiResponse<Page<ReportResponse>> getReports(
            @RequestParam(required = false) Report.ReportStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ApiResponse.success(reportService.getReports(status, pageable));
    }

    @PostMapping("/reports/{id}/resolve")
    public ApiResponse<ReportResponse> resolveReport(
            @PathVariable Long id,
            @RequestBody(required = false) ResolveReportRequest request) {
        String action = request != null ? request.getAction() : null;
        return ApiResponse.success("신고 처리 완료", reportService.resolveReport(id, action));
    }

    @PostMapping("/reports/{id}/reject")
    public ApiResponse<ReportResponse> rejectReport(@PathVariable Long id) {
        return ApiResponse.success("신고 기각 완료", reportService.rejectReport(id));
    }
}
