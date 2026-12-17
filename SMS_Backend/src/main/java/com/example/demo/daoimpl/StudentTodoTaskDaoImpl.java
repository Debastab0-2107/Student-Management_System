package com.example.demo.daoimpl;

import java.util.List;
import org.hibernate.Session;
import org.hibernate.SessionFactory;
import org.springframework.stereotype.Repository;
import com.example.demo.dao.StudentTodoTaskDao;
import com.example.demo.model.StudentTodoTask;

@Repository
public class StudentTodoTaskDaoImpl implements StudentTodoTaskDao {
    private final SessionFactory sessionFactory;
    public StudentTodoTaskDaoImpl(SessionFactory sessionFactory) { this.sessionFactory = sessionFactory; }

    @Override
    public StudentTodoTask save(StudentTodoTask task) {
        Session session = sessionFactory.getCurrentSession();
        session.persist(task); session.flush(); return task;
    }

    @Override
    public StudentTodoTask findByIdAndStudentId(Long todoId, String studentId) {
        return sessionFactory.getCurrentSession().createQuery(
                "FROM StudentTodoTask t WHERE t.todoId=:todoId AND t.studentId=:studentId", StudentTodoTask.class)
            .setParameter("todoId", todoId).setParameter("studentId", studentId).uniqueResult();
    }

    @Override
    public List<StudentTodoTask> findAllByStudentId(String studentId, String status, String priority, String search, String sort) {
        StringBuilder hql = new StringBuilder("FROM StudentTodoTask t WHERE t.studentId=:studentId");
        if (status != null && !status.isBlank()) hql.append(" AND t.status=:status");
        if (priority != null && !priority.isBlank()) hql.append(" AND t.priority=:priority");
        if (search != null && !search.isBlank()) hql.append(" AND (LOWER(t.title) LIKE :q OR LOWER(COALESCE(t.description,'')) LIKE :q)");
        hql.append(orderBy(sort));
        var q = sessionFactory.getCurrentSession().createQuery(hql.toString(), StudentTodoTask.class)
            .setParameter("studentId", studentId);
        if (status != null && !status.isBlank()) q.setParameter("status", status);
        if (priority != null && !priority.isBlank()) q.setParameter("priority", priority);
        if (search != null && !search.isBlank()) q.setParameter("q", "%" + search.toLowerCase() + "%");
        return q.getResultList();
    }

    @Override public long countByStudentId(String studentId) {
        return sessionFactory.getCurrentSession().createQuery("SELECT COUNT(t.todoId) FROM StudentTodoTask t WHERE t.studentId=:studentId", Long.class)
            .setParameter("studentId", studentId).uniqueResult();
    }
    @Override public long countByStudentIdAndStatus(String studentId, String status) {
        return sessionFactory.getCurrentSession().createQuery("SELECT COUNT(t.todoId) FROM StudentTodoTask t WHERE t.studentId=:studentId AND t.status=:status", Long.class)
            .setParameter("studentId", studentId).setParameter("status", status).uniqueResult();
    }

    @Override
    public StudentTodoTask update(StudentTodoTask task) {
        return sessionFactory.getCurrentSession().merge(task);
    }

    @Override
    public boolean deleteByIdAndStudentId(Long todoId, String studentId) {
        int deleted = sessionFactory.getCurrentSession().createMutationQuery(
                "DELETE FROM StudentTodoTask t WHERE t.todoId=:todoId AND t.studentId=:studentId")
            .setParameter("todoId", todoId).setParameter("studentId", studentId).executeUpdate();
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
