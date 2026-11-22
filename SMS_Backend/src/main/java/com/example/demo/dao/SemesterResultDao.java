
package com.example.demo.dao;
import java.util.*;
import com.example.demo.model.Student;
import com.example.demo.model.Subject;
import com.example.demo.model.StudentSubjectResult;
import com.example.demo.model.StudentSemesterResult;
/*
 findStudent() verifies that the student exists.
   findSubject() verifies that the subject exists.
	saveSubjectResult() saves one subject's marks.
	saveSemesterResult() saves the semester's SGPA.
 */

public interface SemesterResultDao {

    // Find student using a Student object.
    Student findStudent(Student student);

    // Find subject using a Subject object.
    Subject findSubject(Subject subject);
    
    //active student find to upload their result only
    List<Subject> findActiveSubjects(Subject subject);

    boolean subjectResultExists(Student student, Subject subject,
                                String semesterId);

    boolean semesterResultExists(Student student, String semesterId);

    // Save one subject-wise result.
    void saveSubjectResult(StudentSubjectResult result);

    // Save one semester-wise SGPA result.
    void saveSemesterResult(StudentSemesterResult result);
}
