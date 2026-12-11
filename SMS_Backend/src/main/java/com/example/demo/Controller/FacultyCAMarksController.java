
package com.example.demo.Controller;

import com.example.demo.dto.response.FacultyCAStudentResponse;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.model.CAMarks;
import com.example.demo.model.Student;
import com.example.demo.service.CAMarksService;
import com.example.demo.service.StudentService;
import com.example.demo.service.SubjectTeacherAssignmentService;

import org.springframework.security.core.Authentication;

/**
 * FacultyCAMarksController
 *
 * Provides semester-wise Continuous Assessment (CA) marks
 * for faculty members.
 *
 * Security:
 * Only authenticated users with the TEACHER role can access
 * endpoints defined in this controller.
 */
@RestController
@RequestMapping("/faculty/internal-marks")
@PreAuthorize("hasRole('TEACHER')")
public class FacultyCAMarksController {

    private final CAMarksService caMarksService;
    private final StudentService studentService;
    private final SubjectTeacherAssignmentService assignmentService;

    /**
     * Constructor-based dependency injection.
     */
    public FacultyCAMarksController(
            CAMarksService caMarksService,
            StudentService studentService,
            SubjectTeacherAssignmentService assignmentService) {

        this.caMarksService = caMarksService;
        this.studentService = studentService;
        this.assignmentService = assignmentService;
    }

    /**
     * Retrieves CA marks for a selected semester.
     *
     * GET /faculty/ca-marks/semester/1
     * GET /faculty/ca-marks/semester/1?courseId=MCA
     *
     * Semester IDs are numeric only: 1, 2, 3, etc.
     */
    @GetMapping("/semester/{semesterId}")
    public ResponseEntity<?> getCAMarksBySemester(
            @PathVariable String semesterId,
            @RequestParam(required = false) String courseId) {

        if (semesterId == null ||
                !semesterId.trim().matches("[1-9][0-9]*")) {

            return ResponseEntity.badRequest().body(
                    Map.of(
                            "message",
                            "Invalid semester ID. Use numeric values such as 1, 2, etc."
                    )
            );
        }

        String normalizedSemester = semesterId.trim();

        List<CAMarks> marks;

        if (courseId != null && !courseId.isBlank()) {

            marks = caMarksService.getCAMarksBySemesterIdAndCourseId(
                    normalizedSemester,
                    courseId.trim().toUpperCase()
            );

        } else {

            marks = caMarksService.getCAMarksBySemesterId(
                    normalizedSemester
            );
        }

        return ResponseEntity.ok(convertCAMarks(marks));
    }

    /**
     * Retrieves only the active subject assignments
     * belonging to the currently logged-in teacher.
     *
     * GET /faculty/ca-marks/assignments
     */
    @GetMapping("/assignments")
    public ResponseEntity<?> getActiveAssignmentsForLoggedInTeacher(
            Authentication authentication) {

        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication.getName() == null
                || authentication.getName().isBlank()) {

            return ResponseEntity.status(401).body(
                    Map.of(
                            "message",
                            "Authenticated teacher ID is missing."
                    )
            );
        }

        String authenticatedTeacherId = authentication.getName();

        return ResponseEntity.ok(
                assignmentService.getActiveAssignmentsByTeacherId(
                        authenticatedTeacherId
                )
        );
    }

    /**
     * Converts CA entity records into response objects.
     *
     * Student details are retrieved using the student identifier
     * stored in each CA record.
     */
    private List<Map<String, Object>> convertCAMarks(
            List<CAMarks> marks) {

        List<Map<String, Object>> response = new ArrayList<>();

        for (CAMarks mark : marks) {

            Map<String, Object> item = new LinkedHashMap<>();

            Student student =
                    studentService.findByStudentId(mark.getStudentId());

            item.put("marksId", mark.getMarksId());
            item.put("studentId", mark.getStudentId());

            if (student != null) {
                item.put("courseId", student.getCourseId());
            } else {
                item.put("courseId", null);
            }

            item.put("subjectId", mark.getSubjectId());
            item.put("teacherId", mark.getTeacherId());
            item.put("semesterId", mark.getSem());
            item.put("totalMarks", mark.getTotalMarks());

            response.add(item);
        }

        return response;
    }

    /**
     * Retrieves students assigned to the logged-in teacher
     * for a particular subject, academic session and semester.
     *
     * GET /faculty/ca-marks/subject/{subjectId}/students
     *
     * Required parameters:
     * sessionId
     * semesterId
     *
     * Teacher ID is obtained from authentication,
     * never from a frontend request parameter.
     */
    @GetMapping("/subject/{subjectId}/students")
    public ResponseEntity<?> getAssignedStudentsWithCAMarks(
            @PathVariable String subjectId,
            @RequestParam String sessionId,
            @RequestParam String semesterId,
            Authentication authentication) {

        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication.getName() == null
                || authentication.getName().isBlank()) {

            return ResponseEntity.status(401).body(
                    Map.of(
                            "message",
                            "Teacher authentication required."
                    )
            );
        }

        if (subjectId == null || subjectId.isBlank()
                || sessionId == null || sessionId.isBlank()
                || semesterId == null || semesterId.isBlank()) {

            return ResponseEntity.badRequest().body(
                    Map.of(
                            "message",
                            "Subject ID, session ID and semester ID are required."
                    )
            );
        }

        String normalizedSemester = semesterId.trim();

        if (!normalizedSemester.matches("[1-9][0-9]*")) {

            return ResponseEntity.badRequest().body(
                    Map.of(
                            "message",
                            "Invalid semester ID. Use numeric values such as 1, 2, etc."
                    )
            );
        }

        String teacherId = authentication.getName();

        List<FacultyCAStudentResponse> students =
                caMarksService.getAssignedStudentsWithCAMarks(
                        teacherId,
                        subjectId.trim(),
                        sessionId.trim(),
                        normalizedSemester
                );

        return ResponseEntity.ok(students);
    }

    /**
     * Uploads CA marks for students assigned to the logged-in teacher.
     *
     * POST /faculty/ca-marks/upload
     *
     * The teacher ID is obtained from Authentication.
     * The frontend cannot choose another teacher's ID.
     *
     * The service validates all records and teacher assignments
     * before sending the complete batch to the DAO.
     */
    @PostMapping("/upload")
    public ResponseEntity<?> uploadFacultyCAMarks(
            @RequestBody List<CAMarks> records,
            Authentication authentication) {

        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication.getName() == null
                || authentication.getName().isBlank()) {

            return ResponseEntity.status(401).body(
                    Map.of(
                            "message",
                            "Teacher authentication required."
                    )
            );
        }

        if (records == null || records.isEmpty()) {

            return ResponseEntity.badRequest().body(
                    Map.of(
                            "message",
                            "No CA marks records were provided."
                    )
            );
        }

        String authenticatedTeacherId = authentication.getName();

        caMarksService.uploadFacultyCAMarks(
                authenticatedTeacherId,
                records
        );

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "CA marks uploaded successfully.",
                        "recordsProcessed",
                        records.size()
                )
        );
    }
}
