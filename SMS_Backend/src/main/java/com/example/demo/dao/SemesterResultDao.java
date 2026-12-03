package com.example.demo.dao;

import java.util.List;

import com.example.demo.model.Student;
import com.example.demo.model.Subject;
import com.example.demo.model.StudentSubjectResult;
import com.example.demo.model.StudentSemesterResult;

/*
 * DAO responsibilities:
 *
 * 1. Find student and subject records.
 * 2. Check whether results already exist.
 * 3. Find active subjects during result upload.
 * 4. Save subject-wise and semester-wise results.
 * 5. Retrieve a student's previously uploaded results.
 */

public interface SemesterResultDao {

    // Find student using a Student object.
    Student findStudent(Student student);

    // Find subject using a Subject object.
    Subject findSubject(Subject subject);

    // Find active subjects for a particular course and semester.
    List<Subject> findActiveSubjects(Subject subject);

    // Check whether a subject result already exists.
    boolean subjectResultExists(
            Student student,
            Subject subject,
            String semesterId);

    // Check whether an SGPA record already exists.
    boolean semesterResultExists(
            Student student,
            String semesterId);

    // Save one subject-wise result.
    void saveSubjectResult(StudentSubjectResult result);

    // Save one semester-wise SGPA result.
    void saveSemesterResult(StudentSemesterResult result);

    /*
     * NEW METHODS FOR STUDENT RESULT VIEW
     */

    // Retrieve all subject-wise results of a student.
    List<StudentSubjectResult> findSubjectResultsByStudent(
            Student student);

    // Retrieve all semester-wise SGPA records of a student.
    List<StudentSemesterResult> findSemesterResultsByStudent(
            Student student);
    
 // Retrieve all students who have semester results.
    List<Student> findStudentsWithResults(String courseId);
    
    
    
    
}