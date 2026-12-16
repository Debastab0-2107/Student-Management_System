package com.example.demo.serviceimpl;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.dao.AdminTodoTaskDao;
import com.example.demo.dto.request.AdminTodoRequest;
import com.example.demo.dto.request.AdminTodoStatusRequest;
import com.example.demo.dto.response.AdminTodoResponse;
import com.example.demo.model.AdminTodoTask;
import com.example.demo.service.AdminTodoTaskService;

@Service
@Transactional
public class AdminTodoTaskServiceImpl implements AdminTodoTaskService {

    private static final Set<String> ALLOWED_STATUSES = Set.of("PENDING", "COMPLETED");
    private static final Set<String> ALLOWED_PRIORITIES = Set.of("LOW", "MEDIUM", "HIGH");

    private final AdminTodoTaskDao adminTodoTaskDao;

    public AdminTodoTaskServiceImpl(AdminTodoTaskDao adminTodoTaskDao) {
        this.adminTodoTaskDao = adminTodoTaskDao;
    }

    @Override
    @Transactional(readOnly = true)
    public List<AdminTodoResponse> getTodos(String adminUsername, String status) {
        String normalizedStatus = normalizeOptionalStatus(status);
        return adminTodoTaskDao.findAllByAdminUsername(requireAdminUsername(adminUsername), normalizedStatus)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public AdminTodoResponse getTodo(Long todoId, String adminUsername) {
        return toResponse(getOwnedTask(todoId, adminUsername));
    }

    @Override
    public AdminTodoResponse createTodo(String adminUsername, AdminTodoRequest request) {
        validateRequest(request, true);

        LocalDateTime now = LocalDateTime.now();
        AdminTodoTask task = new AdminTodoTask();
        task.setAdminUsername(requireAdminUsername(adminUsername));
        task.setTitle(request.getTitle().trim());
        task.setDescription(normalizeDescription(request.getDescription()));
        task.setPriority(normalizePriority(request.getPriority()));
        task.setStatus(normalizeStatusOrDefault(request.getStatus()));
        task.setDueDate(parseDueDate(request.getDueDate()));
        task.setCreatedAt(now);
        task.setUpdatedAt(now);

        return toResponse(adminTodoTaskDao.save(task));
    }

    @Override
    public AdminTodoResponse updateTodo(Long todoId, String adminUsername, AdminTodoRequest request) {
        validateRequest(request, true);
        AdminTodoTask task = getOwnedTask(todoId, adminUsername);

        task.setTitle(request.getTitle().trim());
        task.setDescription(normalizeDescription(request.getDescription()));
        task.setPriority(normalizePriority(request.getPriority()));
        task.setStatus(normalizeStatusOrDefault(request.getStatus()));
        task.setDueDate(parseDueDate(request.getDueDate()));
        task.setUpdatedAt(LocalDateTime.now());

        return toResponse(adminTodoTaskDao.update(task));
    }

    @Override
    public AdminTodoResponse updateTodoStatus(Long todoId, String adminUsername, AdminTodoStatusRequest request) {
        if (request == null || request.getStatus() == null || request.getStatus().isBlank()) {
            throw new IllegalArgumentException("Status is required.");
        }
        AdminTodoTask task = getOwnedTask(todoId, adminUsername);
        task.setStatus(normalizeRequiredStatus(request.getStatus()));
        task.setUpdatedAt(LocalDateTime.now());
        return toResponse(adminTodoTaskDao.update(task));
    }

    @Override
    public void deleteTodo(Long todoId, String adminUsername) {
        boolean deleted = adminTodoTaskDao.deleteByIdAndAdminUsername(requireTodoId(todoId), requireAdminUsername(adminUsername));
        if (!deleted) {
            throw new IllegalArgumentException("To-do task not found.");
        }
    }

    private AdminTodoTask getOwnedTask(Long todoId, String adminUsername) {
        AdminTodoTask task = adminTodoTaskDao.findByIdAndAdminUsername(requireTodoId(todoId), requireAdminUsername(adminUsername));
        if (task == null) {
            throw new IllegalArgumentException("To-do task not found.");
        }
        return task;
    }

    private String requireAdminUsername(String adminUsername) {
        if (adminUsername == null || adminUsername.isBlank()) {
            throw new IllegalArgumentException("Authenticated admin user is required.");
        }
        return adminUsername.trim();
    }

    private Long requireTodoId(Long todoId) {
        if (todoId == null || todoId <= 0) {
            throw new IllegalArgumentException("A valid todoId is required.");
        }
        return todoId;
    }

    private void validateRequest(AdminTodoRequest request, boolean titleRequired) {
        if (request == null) {
            throw new IllegalArgumentException("Request body is required.");
        }
        if (titleRequired && (request.getTitle() == null || request.getTitle().trim().isEmpty())) {
            throw new IllegalArgumentException("Title is required.");
        }
        if (request.getTitle() != null && request.getTitle().trim().length() > 255) {
            throw new IllegalArgumentException("Title must be 255 characters or less.");
        }
        if (request.getDescription() != null && request.getDescription().length() > 5000) {
            throw new IllegalArgumentException("Description must be 5000 characters or less.");
        }
        if (request.getPriority() != null && !request.getPriority().isBlank()) {
            normalizePriority(request.getPriority());
        }
        if (request.getStatus() != null && !request.getStatus().isBlank()) {
            normalizeRequiredStatus(request.getStatus());
        }
        parseDueDate(request.getDueDate());
    }

    private String normalizeDescription(String description) {
        if (description == null) {
            return null;
        }
        String trimmed = description.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private String normalizePriority(String priority) {
        String value = (priority == null || priority.isBlank()) ? "MEDIUM" : priority.trim().toUpperCase();
        if (!ALLOWED_PRIORITIES.contains(value)) {
            throw new IllegalArgumentException("Priority must be LOW, MEDIUM, or HIGH.");
        }
        return value;
    }

    private String normalizeStatusOrDefault(String status) {
        if (status == null || status.isBlank()) {
            return "PENDING";
        }
        return normalizeRequiredStatus(status);
    }

    private String normalizeRequiredStatus(String status) {
        String value = status.trim().toUpperCase();
        if (!ALLOWED_STATUSES.contains(value)) {
            throw new IllegalArgumentException("Status must be PENDING or COMPLETED.");
        }
        return value;
    }

    private String normalizeOptionalStatus(String status) {
        if (status == null || status.isBlank()) {
            return null;
        }
        return normalizeRequiredStatus(status);
    }

    private LocalDate parseDueDate(String dueDate) {
        if (dueDate == null || dueDate.isBlank()) {
            return null;
        }
        try {
            return LocalDate.parse(dueDate.trim());
        } catch (DateTimeParseException ex) {
            throw new IllegalArgumentException("dueDate must be in YYYY-MM-DD format.");
        }
    }

    private AdminTodoResponse toResponse(AdminTodoTask task) {
        AdminTodoResponse response = new AdminTodoResponse();
        response.setTodoId(task.getTodoId());
        response.setTitle(task.getTitle());
        response.setDescription(task.getDescription());
        response.setPriority(task.getPriority());
        response.setStatus(task.getStatus());
        response.setDueDate(task.getDueDate());
        response.setCreatedAt(task.getCreatedAt());
        response.setUpdatedAt(task.getUpdatedAt());
        return response;
    }
}
