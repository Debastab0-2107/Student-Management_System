
package com.example.demo.serviceimpl;

import java.math.BigDecimal;

import java.util.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.example.demo.dao.SemesterResultDao;
import com.example.demo.dto.request.SemesterResultExcelRow;
import com.example.demo.exception.SemesterResultValidationException;
import com.example.demo.model.Student;
import com.example.demo.model.Subject;
import com.example.demo.model.StudentSubjectResult;
import com.example.demo.model.StudentSemesterResult;
import com.example.demo.service.SemesterResultService;
import com.example.demo.util.MarksPolicy;
import com.example.demo.util.SemesterResultExcelParser;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import com.example.demo.service.StudentEmailService;

@Service
public class SemesterResultServiceImpl implements SemesterResultService {

    private final SemesterResultDao semesterResultDao;
    private final SemesterResultExcelParser excelParser;
    private final MarksPolicy marksPolicy;
    
    private final StudentEmailService studentEmailService;

    private static final Logger logger =
            LoggerFactory.getLogger(SemesterResultServiceImpl.class);

    public SemesterResultServiceImpl(
            SemesterResultDao semesterResultDao,
            SemesterResultExcelParser excelParser,
            MarksPolicy marksPolicy,
            StudentEmailService studentEmailService) {

        this.semesterResultDao = semesterResultDao;
        this.excelParser = excelParser;
        this.marksPolicy = marksPolicy;
        this.studentEmailService = studentEmailService;
    }

    @Override
    @Transactional
    public int uploadSemesterResults(MultipartFile file) {

        List<SemesterResultExcelRow> rows = excelParser.parse(file);

        /*
         * Group all subject rows by student and semester.
         * Each group must contain all expected subjects.
         */
        Map<String, List<SemesterResultExcelRow>> groups =
                new LinkedHashMap<>();

        for (SemesterResultExcelRow row : rows) {

            String key = row.getStudentId().trim()
                    + "|" + normalizeSemester(row.getSemester());

            groups.computeIfAbsent(key, value -> new ArrayList<>())
                    .add(row);
        }

        /*
         * Validate every group before saving any record.
         */
        List<StudentSubjectResult> subjectResults =
                new ArrayList<>();

        List<StudentSemesterResult> semesterResults =
                new ArrayList<>();

        for (List<SemesterResultExcelRow> group : groups.values()) {

            validateAndPrepareGroup(
                    group,
                    subjectResults,
                    semesterResults);
        }

        /*
         * Save only after every group passes validation.
         * All saves use the same Spring-managed Hibernate transaction.
         */
        for (StudentSubjectResult result : subjectResults) {
            semesterResultDao.saveSubjectResult(result);
        }

        for (StudentSemesterResult result : semesterResults) {
            semesterResultDao.saveSemesterResult(result);
        }
        
        
     // Collect email addresses of students present in Excel.
        Map<String, Set<String>> studentEmails =
                new LinkedHashMap<>();
        
        Map<String, String> studentNames =
                new LinkedHashMap<>();

        for (List<SemesterResultExcelRow> group : groups.values()) {

            SemesterResultExcelRow first = group.get(0);

            Student studentInput = new Student();
            studentInput.setStudentId(first.getStudentId());

            Student student =
                    semesterResultDao.findStudent(studentInput);

            if (student != null
                    && student.getEmail() != null
                    && !student.getEmail().trim().isEmpty()) {
            	
            	String email = student.getEmail().trim();

            	studentNames.put(email, student.getName());

                studentEmails
                        .computeIfAbsent(
                                student.getEmail().trim(),
                                key -> new LinkedHashSet<>())
                        .add(normalizeSemester(first.getSemester()));
            }
        }

        // Send emails only after successful database commit.
        if (TransactionSynchronizationManager.isSynchronizationActive()) {

            TransactionSynchronizationManager.registerSynchronization(
                new TransactionSynchronization() {

                    @Override
                    public void afterCommit() {

                        studentEmails.forEach((email, semesters) -> {

                            try {
                            	studentEmailService.sendResultReleasedEmail(
                            	        email,
                            	        studentNames.get(email),
                            	        String.join(", ", semesters));

                            } catch (Exception e) {

                                logger.error(
                                        "Result notification email failed for: "
                                        + email,
                                        e);
                            }
                        });
                    }
                });
        }
        
        return subjectResults.size();
    }

    private void validateAndPrepareGroup(
            List<SemesterResultExcelRow> group,
            List<StudentSubjectResult> subjectResults,
            List<StudentSemesterResult> semesterResults) {

        SemesterResultExcelRow first = group.get(0);

        Student studentInput = new Student();
        studentInput.setStudentId(first.getStudentId());

        Student student =
                semesterResultDao.findStudent(studentInput);

        if (student == null) {
            throw new SemesterResultValidationException(
                    "Student not found: " + first.getStudentId());
        }

        if (!student.isActive()) {
            throw new SemesterResultValidationException(
                    "Student " + student.getStudentId()
                    + " is inactive. Result upload rejected.");
        }

        if (!sameText(student.getName(), first.getName())) {
            throw new SemesterResultValidationException(
                    "Student name does not match for ID: "
                    + student.getStudentId());
        }

        if (!sameText(student.getSessionId(), first.getBatch())) {
            throw new SemesterResultValidationException(
                    "Batch does not match for Student ID: "
                    + student.getStudentId()
                    + ". Database batch: " + student.getSessionId()
                    + ", Excel batch: " + first.getBatch());
        }

        String semesterId = normalizeSemester(first.getSemester());

        if (semesterId.isBlank()) {
            throw new SemesterResultValidationException(
                    "Semester is missing for Student ID: "
                    + student.getStudentId());
        }

        /*
         * Load all active subjects expected for this student's course
         * and uploaded semester.
         */
        Subject subjectFilter = new Subject();
        subjectFilter.setCourseId(student.getCourseId());

        // Convert SEM1 to 1 only for the subject database lookup.
        subjectFilter.setSemesterId(semesterId);

        List<Subject> expectedSubjects =
                semesterResultDao.findActiveSubjects(subjectFilter);

        if (expectedSubjects.isEmpty()) {
            throw new SemesterResultValidationException(
                    "No active subjects found for Course ID "
                    + student.getCourseId()
                    + " and Semester " + semesterId);
        }

        Map<String, Subject> expectedSubjectMap = new HashMap<>();

        for (Subject subject : expectedSubjects) {
            expectedSubjectMap.put(subject.getSubjectId(), subject);
        }

        Set<String> uploadedSubjectIds = new HashSet<>();

        boolean anySubjectFailed = false;

        BigDecimal groupSgpa = first.getSgpa();

        for (SemesterResultExcelRow row : group) {

            if (!sameText(row.getStudentId(), first.getStudentId())
                    || !sameText(row.getName(), first.getName())
                    || !sameText(row.getBatch(), first.getBatch())
                    || !sameText(
                            normalizeSemester(row.getSemester()),
                            semesterId)) {

                throw new SemesterResultValidationException(
                        "Inconsistent student or semester details "
                        + "in Excel rows for Student ID: "
                        + first.getStudentId());
            }

            if (!sameDecimal(groupSgpa, row.getSgpa())) {
                throw new SemesterResultValidationException(
                        "Different SGPA values found for Student ID: "
                        + student.getStudentId());
            }

            String subjectId = row.getSubjectId().trim();

            if (!uploadedSubjectIds.add(subjectId)) {
                throw new SemesterResultValidationException(
                        "Duplicate Subject ID " + subjectId
                        + " for Student ID " + student.getStudentId());
            }

            Subject subjectInput = new Subject();
            subjectInput.setSubjectId(subjectId);

            Subject subject =
                    semesterResultDao.findSubject(subjectInput);

            if (subject == null) {
                throw new SemesterResultValidationException(
                        "Subject ID not found: " + subjectId);
            }

            if (!subject.isActive()) {
                throw new SemesterResultValidationException(
                        "Subject " + subjectId + " is inactive.");
            }

            if (!sameText(subject.getCourseId(), student.getCourseId())) {
                throw new SemesterResultValidationException(
                        "Subject " + subjectId
                        + " does not belong to student's course.");
            }

            if (!sameText(
                    normalizeSemester(subject.getSemesterId()),
                    semesterId)) {

                throw new SemesterResultValidationException(
                        "Subject " + subjectId
                        + " does not belong to Semester " + semesterId);
            }

            if (!expectedSubjectMap.containsKey(subjectId)) {
                throw new SemesterResultValidationException(
                        "Unexpected Subject ID: " + subjectId);
            }

            marksPolicy.validateMarks(
                    row.getTheoryMarks(),
                    row.getPracticalMarks(),
                    row.getCaMarks());

            marksPolicy.validateTotal(
                    row.getTheoryMarks(),
                    row.getPracticalMarks(),
                    row.getCaMarks(),
                    row.getTotalMarks());

            marksPolicy.validateStatus(
                    row.getTheoryMarks(),
                    row.getPracticalMarks(),
                    row.getStatus());

            marksPolicy.validateGrade(
                    row.getTotalMarks(),
                    row.getStatus(),
                    row.getGrade());

            if (!"P".equalsIgnoreCase(row.getStatus().trim())) {
                anySubjectFailed = true;
            }

            if (semesterResultDao.subjectResultExists(
                    student, subject, semesterId)) {

                throw new SemesterResultValidationException(
                        "Result already exists for Student ID "
                        + student.getStudentId()
                        + " and Subject ID " + subjectId
                        + " in Semester " + semesterId);
            }

            StudentSubjectResult result =
                    new StudentSubjectResult();

            result.setResultId(UUID.randomUUID().toString());
            result.setStudent(student);
            result.setSubject(subject);
            result.setSemesterId(semesterId);
            result.setTheoryMarks(row.getTheoryMarks());
            result.setPracticalMarks(row.getPracticalMarks());
            result.setCaMarks(row.getCaMarks());
            result.setTotalMarks(row.getTotalMarks());
            result.setGrade(row.getGrade().trim());
            result.setStatus(row.getStatus().trim());

            subjectResults.add(result);
        }

        /*
         * Every active subject in this course/semester must be present.
         */
        if (uploadedSubjectIds.size() != expectedSubjectMap.size()
                || !uploadedSubjectIds.containsAll(
                        expectedSubjectMap.keySet())) {

            Set<String> missingSubjects =
                    new HashSet<>(expectedSubjectMap.keySet());

            missingSubjects.removeAll(uploadedSubjectIds);

            throw new SemesterResultValidationException(
                    "Missing subject rows for Student ID "
                    + student.getStudentId()
                    + ". Missing Subject IDs: " + missingSubjects);
        }

        /*
         * One SGPA record per student per semester.
         */
        if (semesterResultDao.semesterResultExists(
                student, semesterId)) {

            throw new SemesterResultValidationException(
                    "Semester result already exists for Student ID "
                    + student.getStudentId()
                    + " in Semester " + semesterId);
        }

        if (anySubjectFailed) {

            if (groupSgpa != null) {
                throw new SemesterResultValidationException(
                        "SGPA must be blank because Student ID "
                        + student.getStudentId()
                        + " has failed at least one subject.");
            }

        } else {

            marksPolicy.validateSgpa(groupSgpa);
        }

        StudentSemesterResult semesterResult =
                new StudentSemesterResult();

        semesterResult.setSemesterResultId(
                UUID.randomUUID().toString());

        semesterResult.setStudent(student);
        semesterResult.setSemesterId(semesterId);
        semesterResult.setSgpa(groupSgpa);

        semesterResults.add(semesterResult);
    }

    private boolean sameText(String first, String second) {

        if (first == null || second == null) {
            return false;
        }

        return first.trim().equalsIgnoreCase(second.trim());
    }

    private boolean sameDecimal(BigDecimal first, BigDecimal second) {

        if (first == null || second == null) {
            return first == second;
        }

        return first.compareTo(second) == 0;
    }


    private String normalizeSemester(String semester) {

        if (semester == null) {
            return "";
        }

        String value = semester.trim()
                .toUpperCase()
                .replaceAll("\\s+", "");

        value = value.replaceFirst(
                "^(SEMESTER|SEM)", ""
        );

        if (!value.matches("[1-9][0-9]*")) {
            throw new IllegalArgumentException(
                    "Invalid semester ID: " + semester);
        }

        return value;
    }

    
    /**
     * Retrieves all semester results belonging to one student.
     *
     * The student is identified using the Student object.
     *
     * @param student Student object containing the authenticated student ID
     * @return semester-wise subject marks and SGPA
     */
    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getStudentResults(Student student) {

        // Validate the incoming Student object.
        if (student == null
                || student.getStudentId() == null
                || student.getStudentId().trim().isEmpty()) {

            throw new IllegalArgumentException(
                    "Valid student information is required.");
        }

        /*
         * First verify that the student exists in the database.
         */
        Student existingStudent =
                semesterResultDao.findStudent(student);

        if (existingStudent == null) {

            throw new IllegalArgumentException(
                    "Student not found: " + student.getStudentId());
        }

        /*
         * Retrieve all subject-wise results for this student.
         *
         * This DAO method will be added in the next step.
         */
        List<StudentSubjectResult> subjectResults =
                semesterResultDao.findSubjectResultsByStudent(existingStudent);

        /*
         * Retrieve all semester-wise SGPA records for this student.
         *
         * This DAO method will also be added in the next step.
         */
        List<StudentSemesterResult> semesterResults =
                semesterResultDao.findSemesterResultsByStudent(existingStudent);

        /*
         * Prepare the final response.
         * LinkedHashMap maintains the insertion order of fields.
         */
        Map<String, Object> response = new LinkedHashMap<>();

        response.put("studentId", existingStudent.getStudentId());
        response.put("name", existingStudent.getName());
        response.put("courseId", existingStudent.getCourseId());

        /*
         * This map groups subject results semester-wise.
         *
         * Example:
         * SEM1 -> SGPA + subjects
         * SEM2 -> SGPA + subjects
         */
        Map<String, Map<String, Object>> semesterMap =
                new LinkedHashMap<>();

        /*
         * First add the semester records containing SGPA.
         */
        for (StudentSemesterResult semesterResult : semesterResults) {

            String semesterId = semesterResult.getSemesterId();

            Map<String, Object> semesterData =
                    new LinkedHashMap<>();

            semesterData.put("semester", semesterId);
            semesterData.put("sgpa", semesterResult.getSgpa());

            // Each semester will have its own subject list.
            semesterData.put("subjects", new ArrayList<Map<String, Object>>());

            semesterMap.put(semesterId, semesterData);
        }

        /*
         * Now add individual subject marks to their
         * corresponding semester.
         */
        for (StudentSubjectResult subjectResult : subjectResults) {

            String semesterId = subjectResult.getSemesterId();

            /*
             * Normally the semester already exists because
             * the Excel upload creates an SGPA record.
             *
             * This condition also safely handles a missing
             * semester entry.
             */
            if (!semesterMap.containsKey(semesterId)) {

                Map<String, Object> semesterData =
                        new LinkedHashMap<>();

                semesterData.put("semester", semesterId);
                semesterData.put("sgpa", null);
                semesterData.put("subjects", new ArrayList<Map<String, Object>>());

                semesterMap.put(semesterId, semesterData);
            }

            Map<String, Object> semesterData =
                    semesterMap.get(semesterId);

            /*
             * Get the subject list belonging to this semester.
             */
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> subjects =
                    (List<Map<String, Object>>) semesterData.get("subjects");

            /*
             * Prepare one subject's result.
             */
            Map<String, Object> subjectData =
                    new LinkedHashMap<>();

            subjectData.put(
                    "subjectId",
                    subjectResult.getSubject().getSubjectId());

            subjectData.put(
                    "subjectName",
                    subjectResult.getSubject().getSubjectName());

            subjectData.put(
                    "theory",
                    subjectResult.getTheoryMarks());

            subjectData.put(
                    "practical",
                    subjectResult.getPracticalMarks());

            subjectData.put(
                    "ca",
                    subjectResult.getCaMarks());

            subjectData.put(
                    "total",
                    subjectResult.getTotalMarks());

            subjectData.put(
                    "grade",
                    subjectResult.getGrade());

            subjectData.put(
                    "status",
                    subjectResult.getStatus());

            // Add this subject to its semester.
            subjects.add(subjectData);
        }

        /*
         * Convert the semester map into a list for JSON response.
         */
        response.put(
                "semesterResults",
                new ArrayList<>(semesterMap.values()));

        return response;
    }
    
    
    /* Retrieves results for all students, optionally filtered by course. */
    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getAllStudentResults(String courseId) {

        String normalizedCourseId = normalizeCourseId(courseId);
        List<Student> students =
                semesterResultDao.findStudentsWithResults(normalizedCourseId);

        List<Map<String, Object>> results = new ArrayList<>();
        for (Student student : students) {
            results.add(getStudentResults(student));
        }
        return results;
    }

    /* Retrieves one student's result and verifies course when supplied. */
    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getStudentResultsById(
            String studentId, String courseId) {

        if (studentId == null || studentId.trim().isEmpty()) {
            throw new IllegalArgumentException("Valid Student ID is required.");
        }

        Student student = new Student();
        student.setStudentId(studentId.trim());
        Map<String, Object> result = getStudentResults(student);

        String normalizedCourseId = normalizeCourseId(courseId);
        if (normalizedCourseId != null
                && !normalizedCourseId.equalsIgnoreCase(
                        String.valueOf(result.get("courseId")))) {
            throw new IllegalArgumentException(
                    "Student does not belong to course: " + normalizedCourseId);
        }
        return result;
    }

    private String normalizeCourseId(String courseId) {
        if (courseId == null || courseId.trim().isEmpty()) {
            return null;
        }
        return courseId.trim().toUpperCase();
    }
}
