package com.example.demo.service;

import java.util.List;
import java.util.Map;

import org.springframework.web.multipart.MultipartFile;

import com.example.demo.model.Student;

public interface SemesterResultService {

    /*
     * Existing method:
     * Admin uploads semester results through Excel.
     */
    int uploadSemesterResults(MultipartFile file);

    /*
     * New method:
     * Retrieves semester-wise results of a particular Student object.
     */
    Map<String, Object> getStudentResults(Student student);

 // Retrieve results of all students.
    List<Map<String, Object>> getAllStudentResults(String courseId);

    // Retrieve results of one student using Student ID.
    Map<String, Object> getStudentResultsById(String studentId, String courseId);

}