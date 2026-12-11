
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
import com.example.demo.service.CAMarksService;

import com.example.demo.model.Student;
import com.example.demo.service.StudentService;


@RestController
@RequestMapping("/admin/internal-marks")
@PreAuthorize("hasRole('ADMIN')")
public class AdminCAMarksController {

	private final CAMarksService caMarksService;
	private final StudentService studentService;

	public AdminCAMarksController(
	        CAMarksService caMarksService,
	        StudentService studentService) {

	    this.caMarksService = caMarksService;
	    this.studentService = studentService;
	}

    /**
     * Retrieves CA marks for a semester.
     *
     * GET /admin/ca-marks/semester/SEM1
     *
     * Optional course filter:
     * GET /admin/ca-marks/semester/SEM1?courseId=MCA
     */
    @GetMapping("/semester/{semesterId}")
    public ResponseEntity<?> getCAMarksBySemester(
            @PathVariable String semesterId,
            @RequestParam(required = false) String courseId) {

        if (semesterId == null ||
                !semesterId.trim().matches("[1-9][0-9]*")) {

            return ResponseEntity.badRequest().body(
                    Map.of("message",
                            "Invalid semester ID. Use 1, 2, etc."));
        }

        List<CAMarks> marks;

        if (courseId != null && !courseId.isBlank()) {

            marks = caMarksService.getCAMarksBySemesterIdAndCourseId(
                    semesterId,
                    courseId.trim().toUpperCase()
            );

        } else {

            marks = caMarksService.getCAMarksBySemesterId(semesterId);
        }

        List<Map<String, Object>> response = new ArrayList<>();

        for (CAMarks mark : marks) {

            Map<String, Object> item = new LinkedHashMap<>();

            Student student =
                    studentService.findByStudentId(mark.getStudentId());

            item.put("marksId", mark.getMarksId());
            item.put("studentId", mark.getStudentId());

            if (student != null) {
                item.put("courseId", student.getCourseId());

                // Course name is not available from Student.getCourseId().
                // Add courseName only after confirming your Course model.
            }

            item.put("subjectId", mark.getSubjectId());
            item.put("teacherId", mark.getTeacherId());
            item.put("semesterId", mark.getSem());
            item.put("totalMarks", mark.getTotalMarks());

            response.add(item);
        }

        return ResponseEntity.ok(response);
    }
}
