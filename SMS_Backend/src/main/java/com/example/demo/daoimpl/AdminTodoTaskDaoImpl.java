package com.example.demo.daoimpl;

import java.util.List;

import org.hibernate.Session;
import org.hibernate.SessionFactory;
import org.springframework.stereotype.Repository;

import com.example.demo.dao.AdminTodoTaskDao;
import com.example.demo.model.AdminTodoTask;

@Repository
public class AdminTodoTaskDaoImpl implements AdminTodoTaskDao {

    private final SessionFactory sessionFactory;

    public AdminTodoTaskDaoImpl(SessionFactory sessionFactory) {
        this.sessionFactory = sessionFactory;
    }

    @Override
    public AdminTodoTask save(AdminTodoTask task) {
        Session session = sessionFactory.getCurrentSession();
        session.persist(task);
        session.flush();
        return task;
    }

    @Override
    public AdminTodoTask findByIdAndAdminUsername(Long todoId, String adminUsername) {
        Session session = sessionFactory.getCurrentSession();
        return session.createQuery(
                        "FROM AdminTodoTask t WHERE t.todoId = :todoId AND t.adminUsername = :adminUsername",
                        AdminTodoTask.class)
                .setParameter("todoId", todoId)
                .setParameter("adminUsername", adminUsername)
                .uniqueResult();
    }

    @Override
    public List<AdminTodoTask> findAllByAdminUsername(String adminUsername, String status) {
        Session session = sessionFactory.getCurrentSession();

        StringBuilder hql = new StringBuilder(
                "FROM AdminTodoTask t WHERE t.adminUsername = :adminUsername");
        if (status != null && !status.isBlank()) {
            hql.append(" AND t.status = :status");
        }
        hql.append(" ORDER BY CASE WHEN t.status = 'PENDING' THEN 0 ELSE 1 END, ");
        hql.append("CASE WHEN t.dueDate IS NULL THEN 1 ELSE 0 END, t.dueDate ASC, t.createdAt DESC");

        var query = session.createQuery(hql.toString(), AdminTodoTask.class)
                .setParameter("adminUsername", adminUsername);
        if (status != null && !status.isBlank()) {
            query.setParameter("status", status);
        }
        return query.getResultList();
    }

    @Override
    public AdminTodoTask update(AdminTodoTask task) {
        Session session = sessionFactory.getCurrentSession();
        return session.merge(task);
    }

    @Override
    public boolean deleteByIdAndAdminUsername(Long todoId, String adminUsername) {
        Session session = sessionFactory.getCurrentSession();
        int deleted = session.createMutationQuery(
                        "DELETE FROM AdminTodoTask t WHERE t.todoId = :todoId AND t.adminUsername = :adminUsername")
                .setParameter("todoId", todoId)
                .setParameter("adminUsername", adminUsername)
                .executeUpdate();
        return deleted > 0;
    }
}
