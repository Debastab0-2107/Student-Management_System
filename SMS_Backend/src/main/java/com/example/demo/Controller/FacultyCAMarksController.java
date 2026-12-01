
package com.example.demo.Controller;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.model.CAMarks;
import com.example.demo.model.Student;
import com.example.demo.service.CAMarksService;
import com.example.demo.service.StudentService;

/**
 * FacultyCAMarksController
 *
 * Provides semester-wise Continuous Assessment (CA) marks
 * for faculty members.
 *
 * Responsibilities:
 *
 * 1. Retrieve CA marks for a selected semester.
 * 2. Filter CA records by course when courseId is provided.
 * 3. Include student and course information in the response.
 *
 * Security:
 * Only authenticated users with the TEACHER role can access
 * endpoints defined in this controller.
 *
 * Architecture:
 * FacultyCAMarksController
 *          |
 *          v
 * CAMarksService / StudentService
 *          |
 *          v
 * DAO layer
 *          |
 *          v
 * MySQL Database
 */
@RestController
@RequestMapping("/faculty/ca-marks")
@PreAuthorize("hasRole('TEACHER')")
public class FacultyCAMarksController {

    private final CAMarksService caMarksService;
    private final StudentService studentService;

    /**
     * Constructor-based dependency injection.
     *
     * @param caMarksService service for retrieving CA marks
     * @param studentService service for retrieving student details
     */
    public FacultyCAMarksController(
            CAMarksService caMarksService,
            StudentService studentService) {

        this.caMarksService = caMarksService;
        this.studentService = studentService;
    }

    /**
     * Retrieves CA marks for a selected semester.
     *
     * Optional course filtering is supported.
     *
     * Examples:
     *
     * GET /faculty/ca-marks/semester/SEM1
     * GET /faculty/ca-marks/semester/SEM1?courseId=MCA
     * GET /faculty/ca-marks/semester/SEM1?courseId=BCA
     *
     * @param semesterId selected semester identifier
     * @param courseId optional course identifier
     * @return semester-wise CA marks with student and course details
     */
    @GetMapping("/semester/{semesterId}")
    public ResponseEntity<?> getCAMarksBySemester(
            @PathVariable String semesterId,
            @RequestParam(required = false) String courseId) {

        // Validate the requested semester identifier.
        if (semesterId == null ||
                !semesterId.matches("SEM[1-9][0-9]*")) {

            return ResponseEntity.badRequest().body(
                    Map.of(
                            "message",
                            "Invalid semester ID. Use SEM1, SEM2, etc."
                    )
            );
        }

        // Retrieve records based on the optional course filter.
        List<CAMarks> marks;

        if (courseId != null && !courseId.isBlank()) {

            marks = caMarksService.getCAMarksBySemesterIdAndCourseId(
                    semesterId,
                    courseId.trim().toUpperCase()
            );

        } else {

            marks = caMarksService.getCAMarksBySemesterId(semesterId);
        }

        return ResponseEntity.ok(convertCAMarks(marks));
    }

    /**
     * Converts CA entity records into response objects.
     *
     * Student details are retrieved using the student identifier
     * stored in each CA record.
     *
     * @param marks list of CA records
     * @return formatted CA marks response
     */
    private List<Map<String, Object>> convertCAMarks(
            List<CAMarks> marks) {

        List<Map<String, Object>> response = new ArrayList<>();

        for (CAMarks mark : marks) {

            Map<String, Object> item = new LinkedHashMap<>();

            // Retrieve the corresponding student record.
            Student student =
                    studentService.findByStudentId(mark.getStudentId());

            item.put("marksId", mark.getMarksId());
            item.put("studentId", mark.getStudentId());

            // Include course information from the Student entity.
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
}
