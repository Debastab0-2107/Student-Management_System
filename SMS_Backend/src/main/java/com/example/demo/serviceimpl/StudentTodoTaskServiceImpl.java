package com.example.demo.serviceimpl;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.dao.StudentTodoTaskDao;
import com.example.demo.dto.request.StudentTodoRequest;
import com.example.demo.dto.response.StudentTodoResponse;
import com.example.demo.dto.response.StudentTodoSummaryResponse;
import com.example.demo.model.StudentTodoTask;
import com.example.demo.service.StudentTodoTaskService;

@Service
@Transactional
public class StudentTodoTaskServiceImpl implements StudentTodoTaskService {
    private static final Set<String> ALLOWED_STATUSES = Set.of("PENDING", "IN_PROGRESS", "COMPLETED");
    private static final Set<String> ALLOWED_PRIORITIES = Set.of("LOW", "MEDIUM", "HIGH");
    private static final Set<String> ALLOWED_SORTS = Set.of("newest", "oldest", "due_asc", "due_desc", "priority", "status");

    private final StudentTodoTaskDao dao;
    public StudentTodoTaskServiceImpl(StudentTodoTaskDao dao) { this.dao = dao; }

    @Override @Transactional(readOnly = true)
    public List<StudentTodoResponse> getTodos(String studentId, String status, String priority, String search, String sort) {
        String owner = requireOwner(studentId);
        return dao.findAllByStudentId(owner, normalizeOptionalStatus(status), normalizeOptionalPriority(priority),
                normalizeSearch(search), normalizeSort(sort)).stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Override @Transactional(readOnly = true)
    public StudentTodoResponse getTodo(Long todoId, String studentId) { return toResponse(getOwned(todoId, studentId)); }

    @Override
    public StudentTodoResponse createTodo(String studentId, StudentTodoRequest request) {
        validate(request, true);
        LocalDateTime now = LocalDateTime.now();
        StudentTodoTask t = new StudentTodoTask();
        t.setStudentId(requireOwner(studentId));
        t.setTitle(request.getTitle().trim());
        t.setDescription(normalizeDescription(request.getDescription()));
        t.setPriority(normalizePriority(request.getPriority()));
        t.setStatus(normalizeStatusOrDefault(request.getStatus()));
        t.setDueDate(parseDueDate(request.getDueDate()));
        t.setCompletedAt("COMPLETED".equals(t.getStatus()) ? now : null);
        t.setCreatedAt(now); t.setUpdatedAt(now);
        return toResponse(dao.save(t));
    }

    @Override
    public StudentTodoResponse updateTodo(Long todoId, String studentId, StudentTodoRequest request) {
        validate(request, true);
        StudentTodoTask t = getOwned(todoId, studentId);
        String newStatus = normalizeStatusOrDefault(request.getStatus());
        t.setTitle(request.getTitle().trim());
        t.setDescription(normalizeDescription(request.getDescription()));
        t.setPriority(normalizePriority(request.getPriority()));
        t.setDueDate(parseDueDate(request.getDueDate()));
        applyStatus(t, newStatus, LocalDateTime.now());
        t.setUpdatedAt(LocalDateTime.now());
        return toResponse(dao.update(t));
    }

    @Override
    public StudentTodoResponse completeTodo(Long todoId, String studentId) {
        StudentTodoTask t = getOwned(todoId, studentId);
        LocalDateTime now = LocalDateTime.now();
        t.setStatus("COMPLETED"); t.setCompletedAt(now); t.setUpdatedAt(now);
        return toResponse(dao.update(t));
    }

    @Override
    public StudentTodoResponse reopenTodo(Long todoId, String studentId) {
        StudentTodoTask t = getOwned(todoId, studentId);
        LocalDateTime now = LocalDateTime.now();
        t.setStatus("PENDING"); t.setCompletedAt(null); t.setUpdatedAt(now);
        return toResponse(dao.update(t));
    }

    @Override
    public void deleteTodo(Long todoId, String studentId) {
        boolean deleted = dao.deleteByIdAndStudentId(requireTodoId(todoId), requireOwner(studentId));
        if (!deleted) throw new IllegalArgumentException("To-do task not found.");
    }

    @Override @Transactional(readOnly = true)
    public StudentTodoSummaryResponse getSummary(String studentId) {
        String owner = requireOwner(studentId);
        long total = dao.countByStudentId(owner);
        long pending = dao.countByStudentIdAndStatus(owner, "PENDING");
        long inProgress = dao.countByStudentIdAndStatus(owner, "IN_PROGRESS");
        long completed = dao.countByStudentIdAndStatus(owner, "COMPLETED");
        return new StudentTodoSummaryResponse(total, pending, inProgress, completed);
    }

    private StudentTodoTask getOwned(Long todoId, String studentId) {
        StudentTodoTask t = dao.findByIdAndStudentId(requireTodoId(todoId), requireOwner(studentId));
        if (t == null) throw new IllegalArgumentException("To-do task not found.");
        return t;
    }
    private void applyStatus(StudentTodoTask t, String status, LocalDateTime now) {
        t.setStatus(status);
        if ("COMPLETED".equals(status)) { if (t.getCompletedAt() == null) t.setCompletedAt(now); }
        else { t.setCompletedAt(null); }
    }
    private String requireOwner(String v) { if (v == null || v.isBlank()) throw new IllegalArgumentException("Authenticated student user is required."); return v.trim(); }
    private Long requireTodoId(Long id) { if (id == null || id <= 0) throw new IllegalArgumentException("A valid todoId is required."); return id; }
    private void validate(StudentTodoRequest r, boolean titleRequired) {
        if (r == null) throw new IllegalArgumentException("Request body is required.");
        if (titleRequired && (r.getTitle() == null || r.getTitle().trim().isEmpty())) throw new IllegalArgumentException("Title is required.");
        if (r.getTitle() != null && r.getTitle().trim().length() > 255) throw new IllegalArgumentException("Title must be 255 characters or less.");
        if (r.getDescription() != null && r.getDescription().length() > 5000) throw new IllegalArgumentException("Description must be 5000 characters or less.");
        if (r.getPriority() != null && !r.getPriority().isBlank()) normalizePriority(r.getPriority());
        if (r.getStatus() != null && !r.getStatus().isBlank()) normalizeRequiredStatus(r.getStatus());
        parseDueDate(r.getDueDate());
    }
    private String normalizeDescription(String d) { if (d == null) return null; String t = d.trim(); return t.isEmpty() ? null : t; }
    private String normalizePriority(String p) { String v = (p == null || p.isBlank()) ? "MEDIUM" : p.trim().toUpperCase(); if (!ALLOWED_PRIORITIES.contains(v)) throw new IllegalArgumentException("Priority must be LOW, MEDIUM, or HIGH."); return v; }
    private String normalizeStatusOrDefault(String s) { return (s == null || s.isBlank()) ? "PENDING" : normalizeRequiredStatus(s); }
    private String normalizeRequiredStatus(String s) { String v = s.trim().toUpperCase(); if (!ALLOWED_STATUSES.contains(v)) throw new IllegalArgumentException("Status must be PENDING, IN_PROGRESS, or COMPLETED."); return v; }
    private String normalizeOptionalStatus(String s) { return (s == null || s.isBlank()) ? null : normalizeRequiredStatus(s); }
    private String normalizeOptionalPriority(String p) { if (p == null || p.isBlank()) return null; return normalizePriority(p); }
    private String normalizeSearch(String s) { if (s == null) return null; String t = s.trim(); return t.isEmpty() ? null : t; }
    private String normalizeSort(String s) { String v = (s == null || s.isBlank()) ? "newest" : s.trim().toLowerCase(); if (!ALLOWED_SORTS.contains(v)) throw new IllegalArgumentException("Invalid sort value."); return v; }
    private LocalDate parseDueDate(String d) { if (d == null || d.isBlank()) return null; try { return LocalDate.parse(d.trim()); } catch (DateTimeParseException e) { throw new IllegalArgumentException("dueDate must be in YYYY-MM-DD format."); } }
    private StudentTodoResponse toResponse(StudentTodoTask t) {
        StudentTodoResponse r = new StudentTodoResponse();
        r.setTodoId(t.getTodoId()); r.setTitle(t.getTitle()); r.setDescription(t.getDescription()); r.setPriority(t.getPriority());
        r.setStatus(t.getStatus()); r.setDueDate(t.getDueDate()); r.setCompletedAt(t.getCompletedAt()); r.setCreatedAt(t.getCreatedAt()); r.setUpdatedAt(t.getUpdatedAt());
        return r;
    }
}
