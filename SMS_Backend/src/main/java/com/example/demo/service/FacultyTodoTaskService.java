package com.example.demo.service;

import java.util.List;
import com.example.demo.dto.request.FacultyTodoRequest;
import com.example.demo.dto.response.FacultyTodoResponse;
import com.example.demo.dto.response.FacultyTodoSummaryResponse;

public interface FacultyTodoTaskService {
    List<FacultyTodoResponse> getTodos(String teacherId, String status, String priority, String search, String sort);
    FacultyTodoResponse getTodo(Long todoId, String teacherId);
    FacultyTodoResponse createTodo(String teacherId, FacultyTodoRequest request);
    FacultyTodoResponse updateTodo(Long todoId, String teacherId, FacultyTodoRequest request);
    FacultyTodoResponse completeTodo(Long todoId, String teacherId);
    FacultyTodoResponse reopenTodo(Long todoId, String teacherId);
    void deleteTodo(Long todoId, String teacherId);
    FacultyTodoSummaryResponse getSummary(String teacherId);
}
