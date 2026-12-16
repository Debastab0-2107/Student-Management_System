package com.example.demo.serviceimpl;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.dao.FacultyTodoTaskDao;
import com.example.demo.dto.request.FacultyTodoRequest;
import com.example.demo.dto.response.FacultyTodoResponse;
import com.example.demo.dto.response.FacultyTodoSummaryResponse;
import com.example.demo.model.FacultyTodoTask;
import com.example.demo.service.FacultyTodoTaskService;

@Service
@Transactional
public class FacultyTodoTaskServiceImpl implements FacultyTodoTaskService {
    private static final Set<String> ALLOWED_STATUSES = Set.of("PENDING", "IN_PROGRESS", "COMPLETED");
    private static final Set<String> ALLOWED_PRIORITIES = Set.of("LOW", "MEDIUM", "HIGH");
    private static final Set<String> ALLOWED_SORTS = Set.of("newest", "oldest", "due_asc", "due_desc", "priority", "status");

    private final FacultyTodoTaskDao dao;
    public FacultyTodoTaskServiceImpl(FacultyTodoTaskDao dao) { this.dao = dao; }

    @Override @Transactional(readOnly = true)
    public List<FacultyTodoResponse> getTodos(String teacherId, String status, String priority, String search, String sort) {
        String owner = requireOwner(teacherId);
        return dao.findAllByTeacherId(owner, normalizeOptionalStatus(status), normalizeOptionalPriority(priority),
                normalizeSearch(search), normalizeSort(sort)).stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Override @Transactional(readOnly = true)
    public FacultyTodoResponse getTodo(Long todoId, String teacherId) { return toResponse(getOwned(todoId, teacherId)); }

    @Override
    public FacultyTodoResponse createTodo(String teacherId, FacultyTodoRequest request) {
        validate(request, true);
        LocalDateTime now = LocalDateTime.now();
        FacultyTodoTask t = new FacultyTodoTask();
        t.setTeacherId(requireOwner(teacherId));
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
    public FacultyTodoResponse updateTodo(Long todoId, String teacherId, FacultyTodoRequest request) {
        validate(request, true);
        FacultyTodoTask t = getOwned(todoId, teacherId);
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
    public FacultyTodoResponse completeTodo(Long todoId, String teacherId) {
        FacultyTodoTask t = getOwned(todoId, teacherId);
        LocalDateTime now = LocalDateTime.now();
        t.setStatus("COMPLETED"); t.setCompletedAt(now); t.setUpdatedAt(now);
        return toResponse(dao.update(t));
    }

    @Override
    public FacultyTodoResponse reopenTodo(Long todoId, String teacherId) {
        FacultyTodoTask t = getOwned(todoId, teacherId);
        LocalDateTime now = LocalDateTime.now();
        t.setStatus("PENDING"); t.setCompletedAt(null); t.setUpdatedAt(now);
        return toResponse(dao.update(t));
    }

    @Override
    public void deleteTodo(Long todoId, String teacherId) {
        boolean deleted = dao.deleteByIdAndTeacherId(requireTodoId(todoId), requireOwner(teacherId));
        if (!deleted) throw new IllegalArgumentException("To-do task not found.");
    }

    @Override @Transactional(readOnly = true)
    public FacultyTodoSummaryResponse getSummary(String teacherId) {
        String owner = requireOwner(teacherId);
        long total = dao.countByTeacherId(owner);
        long pending = dao.countByTeacherIdAndStatus(owner, "PENDING");
        long inProgress = dao.countByTeacherIdAndStatus(owner, "IN_PROGRESS");
        long completed = dao.countByTeacherIdAndStatus(owner, "COMPLETED");
        return new FacultyTodoSummaryResponse(total, pending, inProgress, completed);
    }

    private FacultyTodoTask getOwned(Long todoId, String teacherId) {
        FacultyTodoTask t = dao.findByIdAndTeacherId(requireTodoId(todoId), requireOwner(teacherId));
        if (t == null) throw new IllegalArgumentException("To-do task not found.");
        return t;
    }
    private void applyStatus(FacultyTodoTask t, String status, LocalDateTime now) {
        t.setStatus(status);
        if ("COMPLETED".equals(status)) { if (t.getCompletedAt() == null) t.setCompletedAt(now); }
        else { t.setCompletedAt(null); }
    }
    private String requireOwner(String v) { if (v == null || v.isBlank()) throw new IllegalArgumentException("Authenticated faculty user is required."); return v.trim(); }
    private Long requireTodoId(Long id) { if (id == null || id <= 0) throw new IllegalArgumentException("A valid todoId is required."); return id; }
    private void validate(FacultyTodoRequest r, boolean titleRequired) {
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
    private FacultyTodoResponse toResponse(FacultyTodoTask t) {
        FacultyTodoResponse r = new FacultyTodoResponse();
        r.setTodoId(t.getTodoId()); r.setTitle(t.getTitle()); r.setDescription(t.getDescription()); r.setPriority(t.getPriority());
        r.setStatus(t.getStatus()); r.setDueDate(t.getDueDate()); r.setCompletedAt(t.getCompletedAt()); r.setCreatedAt(t.getCreatedAt()); r.setUpdatedAt(t.getUpdatedAt());
        return r;
    }
}
