package com.catmu.community.controller;

import com.catmu.community.dto.ApiResponse;
import com.catmu.community.dto.ReportRequest;
import com.catmu.community.dto.ReportResponse;
import com.catmu.community.service.ReportService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @PostMapping
    public ApiResponse<ReportResponse> createReport(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody ReportRequest request) {
        return ApiResponse.success("신고 접수 성공",
                reportService.createReport(userDetails.getUsername(), request));
    }
}
