package com.example.demo.dao;

import java.util.List;
import com.example.demo.model.FacultyTodoTask;

public interface FacultyTodoTaskDao {
    FacultyTodoTask save(FacultyTodoTask task);
    FacultyTodoTask findByIdAndTeacherId(Long todoId, String teacherId);
    List<FacultyTodoTask> findAllByTeacherId(String teacherId, String status, String priority, String search, String sort);
    long countByTeacherIdAndStatus(String teacherId, String status);
    long countByTeacherId(String teacherId);
    FacultyTodoTask update(FacultyTodoTask task);
    boolean deleteByIdAndTeacherId(Long todoId, String teacherId);
}
