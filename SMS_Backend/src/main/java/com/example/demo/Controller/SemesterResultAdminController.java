
package com.example.demo.Controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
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

    // Upload semester results through Excel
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

    // View results of all students
    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAllResults(
            @RequestParam(required = false) String courseId) {
        return ResponseEntity.ok(
                semesterResultService.getAllStudentResults(courseId));
    }

    // View one student's result; optional courseId is checked against the student.
    @GetMapping("/{studentId}")
    public ResponseEntity<Map<String, Object>> getStudentResult(
            @PathVariable String studentId,
            @RequestParam(required = false) String courseId) {
        return ResponseEntity.ok(
                semesterResultService.getStudentResultsById(studentId, courseId));
    }
}
