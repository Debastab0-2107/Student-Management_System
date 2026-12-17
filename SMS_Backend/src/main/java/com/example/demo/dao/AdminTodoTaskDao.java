package com.example.demo.dao;

import java.util.List;

import com.example.demo.model.AdminTodoTask;

public interface AdminTodoTaskDao {

    AdminTodoTask save(AdminTodoTask task);

    AdminTodoTask findByIdAndAdminUsername(Long todoId, String adminUsername);

    List<AdminTodoTask> findAllByAdminUsername(String adminUsername, String status);

    AdminTodoTask update(AdminTodoTask task);

    boolean deleteByIdAndAdminUsername(Long todoId, String adminUsername);
}
