package com.example.demo.Controller;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.example.demo.dto.request.StudentTodoRequest;
import com.example.demo.dto.response.StudentTodoResponse;
import com.example.demo.dto.response.StudentTodoSummaryResponse;
import com.example.demo.service.StudentTodoTaskService;

@RestController
@RequestMapping("/student/todos")
public class StudentTodoController {
    private final StudentTodoTaskService service;
    public StudentTodoController(StudentTodoTaskService service) { this.service = service; }

    @GetMapping
    public ResponseEntity<List<StudentTodoResponse>> getTodos(Authentication auth,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String sort) {
        return ResponseEntity.ok(service.getTodos(auth.getName(), status, priority, q, sort));
    }

    @GetMapping("/summary")
    public ResponseEntity<StudentTodoSummaryResponse> summary(Authentication auth) {
        return ResponseEntity.ok(service.getSummary(auth.getName()));
    }

    @GetMapping("/{todoId}")
    public ResponseEntity<StudentTodoResponse> getTodo(Authentication auth, @PathVariable Long todoId) {
        return ResponseEntity.ok(service.getTodo(todoId, auth.getName()));
    }

    @PostMapping
    public ResponseEntity<StudentTodoResponse> create(Authentication auth, @RequestBody StudentTodoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createTodo(auth.getName(), request));
    }

    @PutMapping("/{todoId}")
    public ResponseEntity<StudentTodoResponse> update(Authentication auth, @PathVariable Long todoId, @RequestBody StudentTodoRequest request) {
        return ResponseEntity.ok(service.updateTodo(todoId, auth.getName(), request));
    }

    @PatchMapping("/{todoId}/complete")
    public ResponseEntity<StudentTodoResponse> complete(Authentication auth, @PathVariable Long todoId) {
        return ResponseEntity.ok(service.completeTodo(todoId, auth.getName()));
    }

    @PatchMapping("/{todoId}/reopen")
    public ResponseEntity<StudentTodoResponse> reopen(Authentication auth, @PathVariable Long todoId) {
        return ResponseEntity.ok(service.reopenTodo(todoId, auth.getName()));
    }

    @DeleteMapping("/{todoId}")
    public ResponseEntity<Void> delete(Authentication auth, @PathVariable Long todoId) {
        service.deleteTodo(todoId, auth.getName());
        return ResponseEntity.noContent().build();
    }
}
