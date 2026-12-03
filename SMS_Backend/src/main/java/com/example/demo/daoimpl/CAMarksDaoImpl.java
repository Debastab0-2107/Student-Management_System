
package com.example.demo.daoimpl;

import java.util.UUID;
import java.util.List;
import java.math.BigDecimal;
import java.util.ArrayList;

import org.hibernate.Session;
import org.hibernate.SessionFactory;
import org.hibernate.Transaction;
import org.springframework.stereotype.Repository;

import com.example.demo.dao.CAMarksDao;
import com.example.demo.model.CAMarks;
import com.example.demo.dto.response.FacultyCAStudentResponse;

/**
 * Hibernate implementation of CAMarksDao.
 *
 * Handles insertion, updating and retrieval of CA records.
 *
 * A complete batch is processed in one database transaction.
 * If any record fails, the complete batch is rolled back.
 */
@Repository
public class CAMarksDaoImpl implements CAMarksDao {

    private final SessionFactory sessionFactory;

    public CAMarksDaoImpl(SessionFactory sessionFactory) {
        this.sessionFactory = sessionFactory;
    }

    /**
     * Inserts new CA records or updates existing records.
     *
     * A record is considered existing when the following values match:
     * studentId + subjectId + semester.
     *
     * Existing primary keys are retained during updates.
     */
    @Override
    public void saveOrUpdateAll(List<CAMarks> records) {

        if (records == null || records.isEmpty()) {
            throw new IllegalArgumentException(
                    "No CA records were provided.");
        }

        try (Session session = sessionFactory.openSession()) {

            Transaction transaction = session.beginTransaction();

            try {

                for (CAMarks incoming : records) {

                    if (incoming == null) {
                        throw new IllegalArgumentException(
                                "CA marks record cannot be null.");
                    }

                    List<CAMarks> existingRecords =
                            session.createQuery(
                                    "FROM CAMarks c "
                                    + "WHERE c.studentId = :studentId "
                                    + "AND c.subjectId = :subjectId "
                                    + "AND c.sem = :semesterId",
                                    CAMarks.class)
                            .setParameter(
                                    "studentId",
                                    incoming.getStudentId())
                            .setParameter(
                                    "subjectId",
                                    incoming.getSubjectId())
                            .setParameter(
                                    "semesterId",
                                    incoming.getSem())
                            .setMaxResults(2)
                            .getResultList();

                    if (existingRecords.size() > 1) {

                        throw new IllegalStateException(
                                "Duplicate CA records already exist for "
                                + "student " + incoming.getStudentId()
                                + ", subject " + incoming.getSubjectId()
                                + " and semester " + incoming.getSem()
                                + ". Resolve the duplicates before uploading.");
                    }

                    if (existingRecords.isEmpty()) {

                        /*
                         * Generate a unique ID for a new CA record.
                         *
                         * The HBM mapping does not map ca_no.
                         * Therefore, Hibernate omits that column from
                         * the INSERT statement and MySQL supplies
                         * ca_no = 1 through its DEFAULT value.
                         */
                        incoming.setMarksId("CA_" + UUID.randomUUID());

                        session.persist(incoming);

                    } else {

                        /*
                         * Update existing marks while retaining the ID.
                         */
                        CAMarks existing = existingRecords.get(0);

                        existing.setTeacherId(incoming.getTeacherId());
                        existing.setTotalMarks(incoming.getTotalMarks());
                    }
                }

                /*
                 * Flush pending changes before committing.
                 * This makes database constraint errors occur
                 * inside the transaction block below.
                 */
                session.flush();

                transaction.commit();

            } catch (RuntimeException exception) {

                /*
                 * Roll back the complete upload if any operation fails.
                 */
                if (transaction.isActive()) {
                    transaction.rollback();
                }

                throw exception;
            }
        }
    }

    /**
     * Retrieves all CA records.
     */
    @Override
    public List<CAMarks> findAll() {

        try (Session session = sessionFactory.openSession()) {

            return session.createQuery(
                    "FROM CAMarks ORDER BY sem, studentId, subjectId",
                    CAMarks.class)
                    .getResultList();
        }
    }

    /**
     * Retrieves a CA record by its primary key.
     */
    @Override
    public CAMarks findById(String marksId) {

        try (Session session = sessionFactory.openSession()) {

            return session.get(CAMarks.class, marksId);
        }
    }

    /**
     * Retrieves all CA records belonging to one student.
     */
    @Override
    public List<CAMarks> findByStudentId(String studentId) {

        try (Session session = sessionFactory.openSession()) {

            return session.createQuery(
                    "FROM CAMarks c "
                    + "WHERE c.studentId = :studentId "
                    + "ORDER BY c.sem, c.subjectId",
                    CAMarks.class)
                    .setParameter("studentId", studentId)
                    .getResultList();
        }
    }

    /**
     * Retrieves all CA records belonging to one semester.
     */
    @Override
    public List<CAMarks> findBySemesterId(String semesterId) {

        try (Session session = sessionFactory.openSession()) {

            return session.createQuery(
                    "FROM CAMarks c "
                    + "WHERE c.sem = :semesterId "
                    + "ORDER BY c.studentId, c.subjectId",
                    CAMarks.class)
                    .setParameter("semesterId", semesterId)
                    .getResultList();
        }
    }

    /**
     * Retrieves CA records by semester and course.
     */
    @Override
    public List<CAMarks> findBySemesterIdAndCourseId(
            String semesterId,
            String courseId) {

        String hql = """
                SELECT c
                FROM CAMarks c, Student s
                WHERE c.studentId = s.studentId
                AND c.sem = :semesterId
                """;

        boolean filterByCourse =
                courseId != null && !courseId.isBlank();

        if (filterByCourse) {
            hql += " AND s.courseId = :courseId";
        }

        /*
         * Use openSession() consistently with the other DAO methods.
         */
        try (Session session = sessionFactory.openSession()) {

            var query = session.createQuery(hql, CAMarks.class)
                    .setParameter("semesterId", semesterId);

            if (filterByCourse) {
                query.setParameter("courseId", courseId.trim());
            }

            return query.getResultList();
        }
    }

    /**
     * Retrieves students assigned to a teacher for a particular
     * subject, academic session and semester, along with their
     * existing CA marks.
     *
     * Only active teachers, assignments, subjects and students
     * are considered.
     *
     * Semester values supplied to this method are numeric:
     * 1, 2, 3, 4, etc.
     *
     * Student, subject and CA marks semester values in the database
     * may be numeric or SEM-prefixed, such as SEM1.
     */
    @Override
    public List<FacultyCAStudentResponse> findAssignedStudentsWithCAMarks(
            String teacherId,
            String subjectId,
            String sessionId,
            String semesterId) {

        try (Session session = sessionFactory.openSession()) {

            String sql =
                    "SELECT " +
                    "st.student_id, " +
                    "st.name, " +
                    "st.session_id, " +
                    "st.current_semester_id, " +
                    "cm.marks_id, " +
                    "cm.total_marks " +

                    "FROM student st " +

                    "JOIN subject s " +
                    "ON s.subject_id = :subjectId " +

                    "JOIN subject_teacher_assignment a " +
                    "ON a.subject_id = s.subject_id " +
                    "AND a.teacher_id = :teacherId " +
                    "AND a.session_id = :sessionId " +
                    "AND a.is_active = 1 " +

                    "JOIN faculty f " +
                    "ON f.teacher_id = a.teacher_id " +
                    "AND f.status = 1 " +

                    /*
                     * FIX:
                     * The API sends semester 1, while an existing
                     * CA record may store SEM1.
                     *
                     * Normalize both sides before comparison.
                     */
                    "LEFT JOIN ca_marks cm " +
                    "ON cm.student_id = st.student_id " +
                    "AND cm.subject_id = s.subject_id " +
                    "AND CAST(REPLACE(UPPER(TRIM(cm.sem)), 'SEM', '') "
                    + "AS UNSIGNED) = CAST(:semesterId AS UNSIGNED) " +

                    "WHERE st.is_active = 1 " +
                    "AND st.session_id = :sessionId " +
                    "AND st.course_id = s.course_id " +

                    /*
                     * Accept both numeric and SEM-prefixed
                     * semester values in the subject table.
                     */
                    "AND CAST(REPLACE(UPPER(TRIM(s.semester_id)), "
                    + "'SEM', '') AS UNSIGNED) = "
                    + "CAST(:semesterId AS UNSIGNED) " +

                    "AND s.is_active = 1 " +

                    /*
                     * Accept both numeric and SEM-prefixed
                     * current semester values in the student table.
                     */
                    "AND CAST(REPLACE(UPPER(TRIM(st.current_semester_id)), "
                    + "'SEM', '') AS UNSIGNED) = "
                    + "CAST(:semesterId AS UNSIGNED) " +

                    "ORDER BY st.name, st.student_id";

            List<Object[]> rows = session.createNativeQuery(
                    sql,
                    Object[].class)
                    .setParameter("teacherId", teacherId)
                    .setParameter("subjectId", subjectId)
                    .setParameter("sessionId", sessionId)
                    .setParameter("semesterId", semesterId)
                    .getResultList();

            List<FacultyCAStudentResponse> result =
                    new ArrayList<>();

            for (Object[] row : rows) {

                BigDecimal marks = null;

                if (row[5] != null) {
                    marks = new BigDecimal(row[5].toString());
                }

                FacultyCAStudentResponse student =
                        new FacultyCAStudentResponse(
                                (String) row[0],
                                (String) row[1],
                                (String) row[2],
                                (String) row[3],
                                (String) row[4],
                                marks
                        );

                result.add(student);
            }

            return result;
        }
    }
}
