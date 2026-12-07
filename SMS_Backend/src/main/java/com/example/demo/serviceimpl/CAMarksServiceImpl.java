
package com.example.demo.serviceimpl;

import java.math.BigDecimal;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.dao.CAMarksDao;
import com.example.demo.dto.response.FacultyCAStudentResponse;
import com.example.demo.model.CAMarks;
import com.example.demo.service.CAMarksService;
import com.example.demo.service.SubjectTeacherAssignmentService;

/**
 * Business logic implementation for Continuous Assessment marks.
 *
 * Enforces the single-CA rules before records are passed to the DAO.
 *
 * One CA record is maintained for each:
 * studentId + subjectId + semester.
 */
@Service
@Transactional
public class CAMarksServiceImpl implements CAMarksService {

    private static final BigDecimal MAX_CA_MARKS =
            BigDecimal.valueOf(25);

    private final CAMarksDao caMarksDao;

    /*
     * Service responsible for validating whether a teacher
     * is authorized to upload CA marks for a particular student,
     * subject and semester.
     */
    private final SubjectTeacherAssignmentService assignmentService;

    public CAMarksServiceImpl(
            CAMarksDao caMarksDao,
            SubjectTeacherAssignmentService assignmentService) {

        this.caMarksDao = caMarksDao;
        this.assignmentService = assignmentService;
    }

    /**
     * Saves one CA record.
     */
    @Override
    public void saveCAMarks(CAMarks caMarks) {

        validateCAMarks(caMarks);

        caMarksDao.saveOrUpdateAll(List.of(caMarks));
    }

    /**
     * Saves or updates multiple CA records.
     */
    @Override
    public void saveAllCAMarks(List<CAMarks> records) {

        if (records == null || records.isEmpty()) {
            throw new IllegalArgumentException(
                    "No CA marks were provided.");
        }

        for (CAMarks record : records) {
            validateCAMarks(record);
        }

        caMarksDao.saveOrUpdateAll(records);
    }

    /**
     * Validates a CA record.
     *
     * CA marks must be between 0 and 25.
     *
     * marksId is optional for new records because the DAO
     * generates a unique marksId before inserting them.
     */
    private void validateCAMarks(CAMarks caMarks) {

        if (caMarks == null) {
            throw new IllegalArgumentException(
                    "CA marks record cannot be null.");
        }

        if (isBlank(caMarks.getStudentId())) {
            throw new IllegalArgumentException(
                    "Student ID is required.");
        }

        if (isBlank(caMarks.getTeacherId())) {
            throw new IllegalArgumentException(
                    "Teacher ID is required.");
        }

        if (isBlank(caMarks.getSubjectId())) {
            throw new IllegalArgumentException(
                    "Subject ID is required.");
        }

        if (isBlank(caMarks.getSem())) {
            throw new IllegalArgumentException(
                    "Semester is required.");
        }

        BigDecimal marks = caMarks.getTotalMarks();

        if (marks == null
                || marks.compareTo(BigDecimal.ZERO) < 0
                || marks.compareTo(MAX_CA_MARKS) > 0) {

            throw new IllegalArgumentException(
                    "CA marks must be between 0 and 25.");
        }

        /*
         * Trim identifiers to avoid accidental whitespace
         * mismatches during database validation.
         */
        caMarks.setStudentId(caMarks.getStudentId().trim());
        caMarks.setTeacherId(caMarks.getTeacherId().trim());
        caMarks.setSubjectId(caMarks.getSubjectId().trim());
        caMarks.setSem(normalizeSemester(caMarks.getSem()));
        if (caMarks.getMarksId() != null
                && !caMarks.getMarksId().isBlank()) {

            caMarks.setMarksId(caMarks.getMarksId().trim());
        }
    }

    /**
     * Normalizes semester values.
     *
     * Supported examples:
     * SEM1  -> 1
     * sem1  -> 1
     * SEM 1 -> 1
     * 1     -> 1
     *
     * The database stores semester_id numerically as a string,
     * so the normalized value is used for validation.
     */
    private String normalizeSemester(String semester) {

        if (isBlank(semester)) {
            throw new IllegalArgumentException(
                    "Semester is required.");
        }

        String normalized = semester.trim();

        normalized = normalized.replaceFirst(
                "(?i)^SEM\\s*",
                ""
        );

        if (!normalized.matches("\\d+")) {
            throw new IllegalArgumentException(
                    "Invalid semester format: " + semester);
        }

        return normalized;
    }

    /**
     * Checks whether a string is null or blank.
     */
    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    /**
     * Retrieves all CA records.
     */
    @Override
    @Transactional(readOnly = true)
    public List<CAMarks> getAllCAMarks() {

        return caMarksDao.findAll();
    }

    /**
     * Retrieves one CA record by its primary key.
     */
    @Override
    @Transactional(readOnly = true)
    public CAMarks getCAMarksById(String marksId) {

        if (isBlank(marksId)) {
            throw new IllegalArgumentException(
                    "Marks ID is required.");
        }

        return caMarksDao.findById(marksId);
    }

    /**
     * Retrieves CA records belonging to one student.
     */
    @Override
    @Transactional(readOnly = true)
    public List<CAMarks> getCAMarksByStudentId(String studentId) {

        if (isBlank(studentId)) {
            throw new IllegalArgumentException(
                    "Student ID is required.");
        }

        return caMarksDao.findByStudentId(studentId);
    }

    /**
     * Retrieves CA records belonging to one semester.
     */
    @Override
    @Transactional(readOnly = true)
    public List<CAMarks> getCAMarksBySemesterId(String semesterId) {

        if (isBlank(semesterId)) {
            throw new IllegalArgumentException(
                    "Semester ID is required.");
        }

        return caMarksDao.findBySemesterId(semesterId);
    }

    /**
     * Retrieves CA records by semester and course.
     */
    @Override
    @Transactional(readOnly = true)
    public List<CAMarks> getCAMarksBySemesterIdAndCourseId(
            String semesterId,
            String courseId) {

        if (isBlank(semesterId)) {
            throw new IllegalArgumentException(
                    "Semester ID is required.");
        }

        if (isBlank(courseId)) {
            throw new IllegalArgumentException(
                    "Course ID is required.");
        }

        return caMarksDao.findBySemesterIdAndCourseId(
                semesterId,
                courseId
        );
    }

    /**
     * Retrieves assigned students with their existing CA marks.
     *
     * The DAO performs the database retrieval.
     * This service validates the input before calling the DAO.
     */
    @Override
    @Transactional(readOnly = true)
    public List<FacultyCAStudentResponse> getAssignedStudentsWithCAMarks(
            String teacherId,
            String subjectId,
            String sessionId,
            String semesterId) {

        if (isBlank(teacherId)) {
            throw new IllegalArgumentException(
                    "Teacher ID is required.");
        }

        if (isBlank(subjectId)) {
            throw new IllegalArgumentException(
                    "Subject ID is required.");
        }

        if (isBlank(sessionId)) {
            throw new IllegalArgumentException(
                    "Academic session ID is required.");
        }

        if (isBlank(semesterId)) {
            throw new IllegalArgumentException(
                    "Semester ID is required.");
        }

        return caMarksDao.findAssignedStudentsWithCAMarks(
                teacherId.trim(),
                subjectId.trim(),
                sessionId.trim(),
                semesterId.trim()
        );
    }

    /**
     * Secure faculty CA marks upload.
     *
     * Every submitted record is validated before saving.
     *
     * The authenticated teacher is checked against the active
     * faculty record and active subject assignment for every student.
     *
     * The entire batch is sent to the DAO only after all records
     * pass validation.
     *
     * If any record fails validation, no records are saved.
     *
     * @param authenticatedTeacherId teacher ID obtained from JWT
     * @param records CA marks submitted by the teacher
     */
    @Override
    public void uploadFacultyCAMarks(
            String authenticatedTeacherId,
            List<CAMarks> records) {

        if (isBlank(authenticatedTeacherId)) {
            throw new IllegalArgumentException(
                    "Authenticated teacher ID is required.");
        }

        if (records == null || records.isEmpty()) {
            throw new IllegalArgumentException(
                    "No CA marks were provided.");
        }

        /*
         * Always use the teacher ID obtained from JWT authentication.
         */
        String teacherId = authenticatedTeacherId.trim();

        /*
         * Prevent duplicate student/subject/semester combinations
         * inside the same upload request.
         */
        Set<String> submittedRecords = new HashSet<>();

        /*
         * Validate the complete batch before database modification.
         */
        for (CAMarks record : records) {

            if (record == null) {
                throw new IllegalArgumentException(
                        "CA marks record cannot be null.");
            }

            /*
             * Ignore any teacher ID supplied by the frontend.
             * Assign the authenticated teacher ID instead.
             */
            record.setTeacherId(teacherId);

            /*
             * Validate required fields and CA marks range.
             */
            validateCAMarks(record);

            /*
             * Normalize semester before database validation.
             *
             * SEM1, sem1 and SEM 1 become 1.
             */
            String normalizedSemester =
                    normalizeSemester(record.getSem());

            record.setSem(normalizedSemester);

            /*
             * Generate a unique key to detect duplicate
             * entries in the same upload request.
             */
            String uniqueKey =
                    record.getStudentId()
                    + "|"
                    + record.getSubjectId()
                    + "|"
                    + record.getSem();

            if (!submittedRecords.add(uniqueKey)) {

                throw new IllegalArgumentException(
                        "Duplicate student/subject/semester entry: "
                        + uniqueKey);
            }

            /*
             * Verify that the authenticated teacher is allowed
             * to upload marks for this particular student.
             *
             * This checks:
             * 1. Teacher account is active.
             * 2. Student is active and belongs to the semester.
             * 3. Subject is active and belongs to the semester.
             * 4. Teacher has an active assignment for the student's
             *    academic session and subject.
             */
            assignmentService.validateTeacherCanUpload(
                    teacherId,
                    record.getStudentId(),
                    record.getSubjectId(),
                    record.getSem()
            );
        }

        /*
         * Save or update the complete batch only after
         * every submitted record has passed validation.
         *
         * Existing marks IDs are retained by the DAO.
         * New marks IDs are generated by the DAO.
         */
        caMarksDao.saveOrUpdateAll(records);
    }
}
