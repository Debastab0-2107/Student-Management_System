
package com.example.demo.Controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.demo.service.SemesterResultService;

@RestController
@RequestMapping("/admin/results")
public class SemesterResultAdminController {

    private final SemesterResultService semesterResultService;

    public SemesterResultAdminController(
            SemesterResultService semesterResultService) {

        this.semesterResultService = semesterResultService;
    }

    @PostMapping("/upload")
    public ResponseEntity<Map<String, Object>> uploadResults(
            @RequestParam("file") MultipartFile file) {

        int uploadedRecords =
                semesterResultService.uploadSemesterResults(file);

        return ResponseEntity
                .status(HttpStatus.OK)
                .body(Map.of(
                        "success", true,
                        "message", "Semester results uploaded successfully.",
                        "subjectResultRecords", uploadedRecords
                ));
    }
}
