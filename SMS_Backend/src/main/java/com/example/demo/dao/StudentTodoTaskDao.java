package com.example.demo.dao;

import java.util.List;
import com.example.demo.model.StudentTodoTask;

public interface StudentTodoTaskDao {
    StudentTodoTask save(StudentTodoTask task);
    StudentTodoTask findByIdAndStudentId(Long todoId, String studentId);
    List<StudentTodoTask> findAllByStudentId(String studentId, String status, String priority, String search, String sort);
    long countByStudentIdAndStatus(String studentId, String status);
    long countByStudentId(String studentId);
    StudentTodoTask update(StudentTodoTask task);
    boolean deleteByIdAndStudentId(Long todoId, String studentId);
}
