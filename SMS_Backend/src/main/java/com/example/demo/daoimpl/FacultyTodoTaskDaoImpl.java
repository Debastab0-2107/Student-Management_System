package com.example.demo.daoimpl;

import java.util.List;
import org.hibernate.Session;
import org.hibernate.SessionFactory;
import org.springframework.stereotype.Repository;
import com.example.demo.dao.FacultyTodoTaskDao;
import com.example.demo.model.FacultyTodoTask;

@Repository
public class FacultyTodoTaskDaoImpl implements FacultyTodoTaskDao {
    private final SessionFactory sessionFactory;
    public FacultyTodoTaskDaoImpl(SessionFactory sessionFactory) { this.sessionFactory = sessionFactory; }

    @Override
    public FacultyTodoTask save(FacultyTodoTask task) {
        Session session = sessionFactory.getCurrentSession();
        session.persist(task); session.flush(); return task;
    }

    @Override
    public FacultyTodoTask findByIdAndTeacherId(Long todoId, String teacherId) {
        return sessionFactory.getCurrentSession().createQuery(
                "FROM FacultyTodoTask t WHERE t.todoId=:todoId AND t.teacherId=:teacherId", FacultyTodoTask.class)
            .setParameter("todoId", todoId).setParameter("teacherId", teacherId).uniqueResult();
    }

    @Override
    public List<FacultyTodoTask> findAllByTeacherId(String teacherId, String status, String priority, String search, String sort) {
        StringBuilder hql = new StringBuilder("FROM FacultyTodoTask t WHERE t.teacherId=:teacherId");
        if (status != null && !status.isBlank()) hql.append(" AND t.status=:status");
        if (priority != null && !priority.isBlank()) hql.append(" AND t.priority=:priority");
        if (search != null && !search.isBlank()) hql.append(" AND (LOWER(t.title) LIKE :q OR LOWER(COALESCE(t.description,'')) LIKE :q)");
        hql.append(orderBy(sort));
        var q = sessionFactory.getCurrentSession().createQuery(hql.toString(), FacultyTodoTask.class)
            .setParameter("teacherId", teacherId);
        if (status != null && !status.isBlank()) q.setParameter("status", status);
        if (priority != null && !priority.isBlank()) q.setParameter("priority", priority);
        if (search != null && !search.isBlank()) q.setParameter("q", "%" + search.toLowerCase() + "%");
        return q.getResultList();
    }

    @Override public long countByTeacherId(String teacherId) {
        return sessionFactory.getCurrentSession().createQuery("SELECT COUNT(t.todoId) FROM FacultyTodoTask t WHERE t.teacherId=:teacherId", Long.class)
            .setParameter("teacherId", teacherId).uniqueResult();
    }
    @Override public long countByTeacherIdAndStatus(String teacherId, String status) {
        return sessionFactory.getCurrentSession().createQuery("SELECT COUNT(t.todoId) FROM FacultyTodoTask t WHERE t.teacherId=:teacherId AND t.status=:status", Long.class)
            .setParameter("teacherId", teacherId).setParameter("status", status).uniqueResult();
    }

    @Override
    public FacultyTodoTask update(FacultyTodoTask task) {
        return sessionFactory.getCurrentSession().merge(task);
    }

    @Override
    public boolean deleteByIdAndTeacherId(Long todoId, String teacherId) {
        int deleted = sessionFactory.getCurrentSession().createMutationQuery(
                "DELETE FROM FacultyTodoTask t WHERE t.todoId=:todoId AND t.teacherId=:teacherId")
            .setParameter("todoId", todoId).setParameter("teacherId", teacherId).executeUpdate();
        return deleted > 0;
    }

    private String orderBy(String sort) {
        String s = sort == null ? "newest" : sort.trim().toLowerCase();
        return switch (s) {
            case "oldest" -> " ORDER BY t.createdAt ASC";
            case "due_asc" -> " ORDER BY CASE WHEN t.dueDate IS NULL THEN 1 ELSE 0 END, t.dueDate ASC, t.createdAt DESC";
            case "due_desc" -> " ORDER BY CASE WHEN t.dueDate IS NULL THEN 1 ELSE 0 END, t.dueDate DESC, t.createdAt DESC";
            case "priority" -> " ORDER BY CASE t.priority WHEN 'HIGH' THEN 0 WHEN 'MEDIUM' THEN 1 ELSE 2 END, t.createdAt DESC";
            case "status" -> " ORDER BY CASE t.status WHEN 'PENDING' THEN 0 WHEN 'IN_PROGRESS' THEN 1 ELSE 2 END, t.createdAt DESC";
            default -> " ORDER BY t.createdAt DESC";
        };
    }
}
