package com.example.demo.daoimpl;

import java.util.List;

import org.hibernate.Session;
import org.hibernate.SessionFactory;
import org.springframework.stereotype.Repository;

import com.example.demo.dao.SemesterResultDao;
import com.example.demo.model.Student;
import com.example.demo.model.Subject;
import com.example.demo.model.StudentSubjectResult;
import com.example.demo.model.StudentSemesterResult;

@Repository
public class SemesterResultDaoImpl implements SemesterResultDao {

    private final SessionFactory sessionFactory;

    public SemesterResultDaoImpl(SessionFactory sessionFactory) {
        this.sessionFactory = sessionFactory;
    }

    /*
     * Returns the current Spring-managed Hibernate session.
     */
    private Session currentSession() {
        return sessionFactory.getCurrentSession();
    }

    @Override
    public Student findStudent(Student student) {

        return currentSession().get(
                Student.class,
                student.getStudentId());
    }

    @Override
    public Subject findSubject(Subject subject) {

        return currentSession().get(
                Subject.class,
                subject.getSubjectId());
    }

    @Override
    public List<Subject> findActiveSubjects(Subject subject) {

        return currentSession()
                .createQuery(
                    "FROM Subject s "
                    + "WHERE s.courseId = :courseId "
                    + "AND s.semesterId = :semesterId "
                    + "AND s.active = true",
                    Subject.class)
                .setParameter("courseId", subject.getCourseId())
                .setParameter("semesterId", subject.getSemesterId())
                .getResultList();
    }

    @Override
    public boolean subjectResultExists(
            Student student,
            Subject subject,
            String semesterId) {

        Long count = currentSession()
                .createQuery(
                    "SELECT COUNT(r) FROM StudentSubjectResult r "
                    + "WHERE r.student.studentId = :studentId "
                    + "AND r.subject.subjectId = :subjectId "
                    + "AND r.semesterId = :semesterId",
                    Long.class)
                .setParameter("studentId", student.getStudentId())
                .setParameter("subjectId", subject.getSubjectId())
                .setParameter("semesterId", semesterId)
                .uniqueResult();

        return count != null && count > 0;
    }

    @Override
    public boolean semesterResultExists(
            Student student,
            String semesterId) {

        Long count = currentSession()
                .createQuery(
                    "SELECT COUNT(r) FROM StudentSemesterResult r "
                    + "WHERE r.student.studentId = :studentId "
                    + "AND r.semesterId = :semesterId",
                    Long.class)
                .setParameter("studentId", student.getStudentId())
                .setParameter("semesterId", semesterId)
                .uniqueResult();

        return count != null && count > 0;
    }

    @Override
    public void saveSubjectResult(StudentSubjectResult result) {

        currentSession().persist(result);
    }

    @Override
    public void saveSemesterResult(StudentSemesterResult result) {

        currentSession().persist(result);
    }

    /*
     * NEW METHOD 1:
     *
     * Fetch all subject-wise results of a particular student.
     *
     * Example:
     * MCA2026001 -> SEM1 -> MCAN-101, MCAN-102, etc.
     */
    @Override
    public List<StudentSubjectResult> findSubjectResultsByStudent(
            Student student) {

        return currentSession()
                .createQuery(
                    "FROM StudentSubjectResult r "
                    + "WHERE r.student.studentId = :studentId "
                    + "ORDER BY r.semesterId ASC, "
                    + "r.subject.subjectId ASC",
                    StudentSubjectResult.class)
                .setParameter("studentId", student.getStudentId())
                .getResultList();
    }

    /*
     * NEW METHOD 2:
     *
     * Fetch all semester-wise SGPA records of a particular student.
     *
     * Example:
     * MCA2026001 -> SEM1 -> 8.25
     * MCA2026001 -> SEM2 -> 8.50
     */
    @Override
    public List<StudentSemesterResult> findSemesterResultsByStudent(
            Student student) {

        return currentSession()
                .createQuery(
                    "FROM StudentSemesterResult r "
                    + "WHERE r.student.studentId = :studentId "
                    + "ORDER BY r.semesterId ASC",
                    StudentSemesterResult.class)
                .setParameter("studentId", student.getStudentId())
                .getResultList();
    }
    
    @Override
    public List<Student> findStudentsWithResults(String courseId) {
        return currentSession()
            .createQuery(
                "SELECT s "
                + "FROM Student s "
                + "WHERE (:courseId IS NULL OR UPPER(s.courseId) = :courseId) "
                + "AND EXISTS ("
                + "    SELECT 1 "
                + "    FROM StudentSubjectResult r "
                + "    WHERE r.student.studentId = s.studentId"
                + ") "
                + "ORDER BY s.studentId ASC",
                Student.class)
            .setParameter("courseId", courseId)
            .getResultList();
    }
}