package com.example.demo.service;

import java.util.List;

import com.example.demo.dto.request.AdminTodoRequest;
import com.example.demo.dto.request.AdminTodoStatusRequest;
import com.example.demo.dto.response.AdminTodoResponse;

public interface AdminTodoTaskService {

    List<AdminTodoResponse> getTodos(String adminUsername, String status);

    AdminTodoResponse getTodo(Long todoId, String adminUsername);

    AdminTodoResponse createTodo(String adminUsername, AdminTodoRequest request);

    AdminTodoResponse updateTodo(Long todoId, String adminUsername, AdminTodoRequest request);

    AdminTodoResponse updateTodoStatus(Long todoId, String adminUsername, AdminTodoStatusRequest request);

    void deleteTodo(Long todoId, String adminUsername);
}
