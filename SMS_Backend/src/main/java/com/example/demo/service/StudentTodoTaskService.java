package com.example.demo.service;

import java.util.List;
import com.example.demo.dto.request.StudentTodoRequest;
import com.example.demo.dto.response.StudentTodoResponse;
import com.example.demo.dto.response.StudentTodoSummaryResponse;

public interface StudentTodoTaskService {
    List<StudentTodoResponse> getTodos(String studentId, String status, String priority, String search, String sort);
    StudentTodoResponse getTodo(Long todoId, String studentId);
    StudentTodoResponse createTodo(String studentId, StudentTodoRequest request);
    StudentTodoResponse updateTodo(Long todoId, String studentId, StudentTodoRequest request);
    StudentTodoResponse completeTodo(Long todoId, String studentId);
    StudentTodoResponse reopenTodo(Long todoId, String studentId);
    void deleteTodo(Long todoId, String studentId);
    StudentTodoSummaryResponse getSummary(String studentId);
}
