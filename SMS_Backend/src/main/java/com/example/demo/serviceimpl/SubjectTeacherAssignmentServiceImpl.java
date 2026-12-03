package com.example.demo.serviceimpl;

import java.util.HashSet;
import com.example.demo.dto.response.SubjectTeacherAssignmentResponse;
import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.security.access.AccessDeniedException;

import com.example.demo.dao.SubjectTeacherAssignmentDao;
import com.example.demo.service.SubjectTeacherAssignmentExcelRow;
import com.example.demo.service.SubjectTeacherAssignmentService;

@Service
public class SubjectTeacherAssignmentServiceImpl implements SubjectTeacherAssignmentService {
    private final SubjectTeacherAssignmentDao assignmentDao;

    public SubjectTeacherAssignmentServiceImpl(SubjectTeacherAssignmentDao assignmentDao) {
        this.assignmentDao = assignmentDao;
    }

    @Override
    public int processUpload(List<SubjectTeacherAssignmentExcelRow> rows) {
        if (rows == null || rows.isEmpty()) {
            throw new IllegalArgumentException("No assignment rows supplied.");
        }

        // Validate the entire workbook before changing any database rows.
        Set<String> seen = new HashSet<>();
        for (int i = 0; i < rows.size(); i++) {
            SubjectTeacherAssignmentExcelRow row = rows.get(i);
            if (row == null || blank(row.getTeacherId()) || blank(row.getSubjectId())
                    || blank(row.getSessionId()) || blank(row.getAction())) {
                throw new IllegalArgumentException("Incomplete assignment at workbook data row " + (i + 1) + ".");
            }
            String action = row.getAction().trim().toUpperCase();
            if (!action.equals("ASSIGN") && !action.equals("DEACTIVATE")) {
                throw new IllegalArgumentException("Unsupported action at workbook data row " + (i + 1) + ".");
            }
            String key = row.getTeacherId().trim() + "|" + row.getSubjectId().trim()
                    + "|" + row.getSessionId().trim();
            if (!seen.add(key)) {
                throw new IllegalArgumentException("Duplicate teacher/subject/session combination in Excel: " + key);
            }
            if (action.equals("ASSIGN")) {
                if (!assignmentDao.isActiveTeacher(row.getTeacherId().trim())) {
                    throw new IllegalArgumentException("Teacher is missing or inactive: " + row.getTeacherId());
                }
                if (!assignmentDao.isActiveSubject(row.getSubjectId().trim())) {
                    throw new IllegalArgumentException("Subject is missing or inactive: " + row.getSubjectId());
                }
            } else if (!assignmentDao.assignmentExists(row.getTeacherId().trim(),
                    row.getSubjectId().trim(), row.getSessionId().trim())) {
                throw new IllegalArgumentException("Cannot deactivate an assignment that does not exist: " + key);
            }
        }

        // Apply only after all rows pass validation.
        for (SubjectTeacherAssignmentExcelRow row : rows) {
            String teacher = row.getTeacherId().trim();
            String subject = row.getSubjectId().trim();
            String session = row.getSessionId().trim();
            if (row.getAction().trim().equalsIgnoreCase("ASSIGN")) {
                assignmentDao.activate(teacher, subject, session);
            } else {
                assignmentDao.deactivate(teacher, subject, session);
            }
        }
        return rows.size();
    }

    private boolean blank(String value) {
        return value == null || value.trim().isEmpty();
    }

    @Override
    public void validateTeacherCanUpload(
            String authenticatedTeacherId,
            String studentId,
            String subjectId,
            String semesterId) {

        if (authenticatedTeacherId == null ||
                authenticatedTeacherId.trim().isEmpty()) {

            throw new AccessDeniedException(
                    "Authenticated teacher ID is missing.");
        }
        // STEP 1: Check faculty account status first.
        if (!assignmentDao.isActiveTeacher(authenticatedTeacherId)) {

            throw new AccessDeniedException(
                    "Inactive faculty cannot upload CA marks. "
                    + "Teacher ID: " + authenticatedTeacherId);
        }

     // STEP 2: Verify student belongs to selected semester.
        boolean validStudent =
                assignmentDao.isActiveStudentInSemester(
                        studentId,
                        semesterId);

        if (!validStudent) {

            throw new AccessDeniedException(
                    "Student " + studentId
                    + " is inactive or does not belong to semester "
                    + semesterId + ".");
        }

        // STEP 3: Verify subject belongs to selected semester.
        boolean validSubject =
                assignmentDao.isActiveSubjectInSemester(
                        subjectId,
                        semesterId);

        if (!validSubject) {

            throw new AccessDeniedException(
                    "Subject " + subjectId
                    + " is inactive or does not belong to semester "
                    + semesterId + ".");
        }
     // STEP 4: Verify that this teacher is assigned
     // to this subject for the student's academic session.

     boolean assigned =
             assignmentDao.isTeacherAssignedForStudentSubjectSemester(
                     authenticatedTeacherId,
                     studentId,
                     subjectId,
                     semesterId
             );

     if (!assigned) {
         throw new AccessDeniedException(
                 "You are not assigned to upload CA marks for subject "
                 + subjectId
                 + " for student "
                 + studentId
                 + " in semester "
                 + semesterId
         );
     }
    }
    
    @Override
    public List<SubjectTeacherAssignmentResponse> getActiveAssignments() {
        return assignmentDao.getActiveAssignments();
    }
    
    @Override
    public List<SubjectTeacherAssignmentResponse>
    getActiveAssignmentsByTeacherId(String teacherId) {

        return assignmentDao.getActiveAssignmentsByTeacherId(teacherId);
    }
}