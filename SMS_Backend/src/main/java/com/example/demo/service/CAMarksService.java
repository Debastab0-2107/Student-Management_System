
package com.example.demo.service;

import java.util.List;

import com.example.demo.model.CAMarks;
import com.example.demo.dto.response.FacultyCAStudentResponse;

/**
 * Business service contract for Continuous Assessment marks.
 *
 * Defines the operations available for saving, updating
 * and retrieving CA marks.
 *
 * Also provides operations for faculty members to retrieve
 * students assigned to their subjects and securely upload
 * their Continuous Assessment marks.
 */
public interface CAMarksService {

    /**
     * Saves one CA record.
     */
    void saveCAMarks(CAMarks caMarks);

    /**
     * Saves or updates a batch of CA records.
     */
    void saveAllCAMarks(List<CAMarks> records);

    /**
     * Retrieves all CA records.
     */
    List<CAMarks> getAllCAMarks();

    /**
     * Retrieves a CA record by its primary key.
     */
    CAMarks getCAMarksById(String marksId);

    /**
     * Retrieves CA records belonging to one student.
     */
    List<CAMarks> getCAMarksByStudentId(String studentId);

    /**
     * Retrieves CA records belonging to one semester.
     */
    List<CAMarks> getCAMarksBySemesterId(String semesterId);

    /**
     * Retrieves CA records by semester and course.
     */
    List<CAMarks> getCAMarksBySemesterIdAndCourseId(
            String semesterId,
            String courseId
    );

    /**
     * Retrieves students assigned to a teacher for a particular
     * subject, academic session and semester, along with their
     * existing CA marks.
     *
     * Only students belonging to the teacher's active assignment
     * should be returned.
     */
    List<FacultyCAStudentResponse> getAssignedStudentsWithCAMarks(
            String teacherId,
            String subjectId,
            String sessionId,
            String semesterId
    );

    /**
     * Securely uploads or updates CA marks for multiple students.
     *
     * The authenticated teacher ID is supplied by the controller
     * from the JWT, not from the request body.
     *
     * The implementation must validate every submitted record
     * and verify that the teacher is authorized to upload marks
     * for every student before saving the batch.
     *
     * @param authenticatedTeacherId teacher ID obtained from JWT
     * @param records list of CA marks submitted by the teacher
     */
    void uploadFacultyCAMarks(
            String authenticatedTeacherId,
            List<CAMarks> records
    );
}
