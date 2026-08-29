package com.catmu.community.dto;

import com.catmu.community.entity.Report;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ReportRequest {

    @NotNull
    private Report.TargetType targetType;

    @NotNull
    private Long targetId;

    @NotBlank
    private String reason;
}
