package com.example.demo.Controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dto.request.AdminTodoRequest;
import com.example.demo.dto.request.AdminTodoStatusRequest;
import com.example.demo.dto.response.AdminTodoResponse;
import com.example.demo.service.AdminTodoTaskService;

@RestController
@RequestMapping("/admin/todos")
public class AdminTodoController {

    private final AdminTodoTaskService adminTodoTaskService;

    public AdminTodoController(AdminTodoTaskService adminTodoTaskService) {
        this.adminTodoTaskService = adminTodoTaskService;
    }

    @GetMapping
    public ResponseEntity<List<AdminTodoResponse>> getTodos(
            Authentication authentication,
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(
                adminTodoTaskService.getTodos(authentication.getName(), status));
    }

    @GetMapping("/{todoId}")
    public ResponseEntity<AdminTodoResponse> getTodo(
            Authentication authentication,
            @PathVariable Long todoId) {
        return ResponseEntity.ok(
                adminTodoTaskService.getTodo(todoId, authentication.getName()));
    }

    @PostMapping
    public ResponseEntity<AdminTodoResponse> createTodo(
            Authentication authentication,
            @RequestBody AdminTodoRequest request) {
        AdminTodoResponse created = adminTodoTaskService.createTodo(authentication.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{todoId}")
    public ResponseEntity<AdminTodoResponse> updateTodo(
            Authentication authentication,
            @PathVariable Long todoId,
            @RequestBody AdminTodoRequest request) {
        return ResponseEntity.ok(
                adminTodoTaskService.updateTodo(todoId, authentication.getName(), request));
    }

    @PatchMapping("/{todoId}/status")
    public ResponseEntity<AdminTodoResponse> updateTodoStatus(
            Authentication authentication,
            @PathVariable Long todoId,
            @RequestBody AdminTodoStatusRequest request) {
        return ResponseEntity.ok(
                adminTodoTaskService.updateTodoStatus(todoId, authentication.getName(), request));
    }

    @DeleteMapping("/{todoId}")
    public ResponseEntity<Void> deleteTodo(
            Authentication authentication,
            @PathVariable Long todoId) {
        adminTodoTaskService.deleteTodo(todoId, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}
