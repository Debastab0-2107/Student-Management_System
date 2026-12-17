package com.example.demo.Controller;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.example.demo.dto.request.FacultyTodoRequest;
import com.example.demo.dto.response.FacultyTodoResponse;
import com.example.demo.dto.response.FacultyTodoSummaryResponse;
import com.example.demo.service.FacultyTodoTaskService;

@RestController
@RequestMapping("/faculty/todos")
public class FacultyTodoController {
    private final FacultyTodoTaskService service;
    public FacultyTodoController(FacultyTodoTaskService service) { this.service = service; }

    @GetMapping
    public ResponseEntity<List<FacultyTodoResponse>> getTodos(Authentication auth,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String sort) {
        return ResponseEntity.ok(service.getTodos(auth.getName(), status, priority, q, sort));
    }

    @GetMapping("/summary")
    public ResponseEntity<FacultyTodoSummaryResponse> summary(Authentication auth) {
        return ResponseEntity.ok(service.getSummary(auth.getName()));
    }

    @GetMapping("/{todoId}")
    public ResponseEntity<FacultyTodoResponse> getTodo(Authentication auth, @PathVariable Long todoId) {
        return ResponseEntity.ok(service.getTodo(todoId, auth.getName()));
    }

    @PostMapping
    public ResponseEntity<FacultyTodoResponse> create(Authentication auth, @RequestBody FacultyTodoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createTodo(auth.getName(), request));
    }

    @PutMapping("/{todoId}")
    public ResponseEntity<FacultyTodoResponse> update(Authentication auth, @PathVariable Long todoId, @RequestBody FacultyTodoRequest request) {
        return ResponseEntity.ok(service.updateTodo(todoId, auth.getName(), request));
    }

    @PatchMapping("/{todoId}/complete")
    public ResponseEntity<FacultyTodoResponse> complete(Authentication auth, @PathVariable Long todoId) {
        return ResponseEntity.ok(service.completeTodo(todoId, auth.getName()));
    }

    @PatchMapping("/{todoId}/reopen")
    public ResponseEntity<FacultyTodoResponse> reopen(Authentication auth, @PathVariable Long todoId) {
        return ResponseEntity.ok(service.reopenTodo(todoId, auth.getName()));
    }

    @DeleteMapping("/{todoId}")
    public ResponseEntity<Void> delete(Authentication auth, @PathVariable Long todoId) {
        service.deleteTodo(todoId, auth.getName());
        return ResponseEntity.noContent().build();
    }
}
