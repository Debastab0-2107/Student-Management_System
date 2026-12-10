package com.example.demo.daoimpl;

import java.util.List;

import org.hibernate.Session;
import org.hibernate.SessionFactory;
import org.springframework.stereotype.Repository;

import com.example.demo.dao.StudentDao;
import com.example.demo.model.Student;

/**
 * StudentDaoImpl
 *
 * Hibernate-based implementation of StudentDao.
 *
 * This class performs database operations for the Student entity
 * using native Hibernate Session and HQL.
 *
 * Spring Data JPA is intentionally not used.
 *
 * Important security/design rule:
 *
 * Student profile updates are restricted to student-editable fields.
 * Authority-controlled fields such as studentId, name, phoneNumber,
 * courseId, and sessionId are never modified by updateStudentProfile().
 */
@Repository
public class StudentDaoImpl implements StudentDao {

    /*
     * Hibernate SessionFactory used to create database sessions.
     */
    private final SessionFactory sessionFactory;

    /**
     * Creates the StudentDaoImpl with the application's
     * Hibernate SessionFactory.
     *
     * @param sessionFactory configured Hibernate SessionFactory
     */
    public StudentDaoImpl(SessionFactory sessionFactory) {
        this.sessionFactory = sessionFactory;
    }

    /**
     * Saves a new student record.
     *
     * This method is mainly used by the Excel import workflow.
     *
     * @param student student object to save
     * @return saved student
     */
    @Override
    public Student save(Student student) {

        try {

            Session session = sessionFactory.getCurrentSession();

            session.persist(student);

            return student;

        } catch (Exception e) {

            throw new RuntimeException(
                    "Failed to save student with ID: "
                            + student.getStudentId(),
                    e);
        }
    }

    /**
     * Finds a student by the authority-assigned student ID.
     *
     * @param studentId authority-assigned student ID
     * @return matching student, or null when not found
     */
    @Override
    public Student findByStudentId(Student student) {

        try {

            Session session = sessionFactory.getCurrentSession();

            String hql =
                    "FROM Student s WHERE s.studentId = :studentId";

            return session.createQuery(hql, Student.class)
                    .setParameter("studentId", student.getStudentId())
                    .uniqueResult();

        } catch (Exception e) {

            throw new RuntimeException(
                    "Failed to find student with ID: "
                            + student.getStudentId(),
                    e);
        }
    }

    /**
     * Checks whether a student already exists with the supplied
     * authority-assigned student ID.
     *
     * @param studentId student ID to check
     * @return true when the student exists, otherwise false
     */
    @Override
    public boolean existsByStudentId(Student student) {

        try {

            Session session = sessionFactory.getCurrentSession();

            String hql =
                    "SELECT COUNT(s) "
                    + "FROM Student s "
                    + "WHERE s.studentId = :studentId";

            Long count = session.createQuery(hql, Long.class)
                    .setParameter("studentId", student.getStudentId())
                    .uniqueResult();

            return count != null && count > 0;

        } catch (Exception e) {

            throw new RuntimeException(
                    "Failed to check student ID: "
                            + student.getStudentId(),
                    e);
        }
    }
    /**
     * Retrieves all student records.
     *
     * @return list containing all students
     */
    @Override
    public List<Student> findAll() {

        try {

            Session session = sessionFactory.getCurrentSession();

            String hql =
                    "FROM Student s ORDER BY s.studentId";

            return session.createQuery(hql, Student.class)
                    .getResultList();

        } catch (Exception e) {

            throw new RuntimeException(
                    "Failed to retrieve students",
                    e);
        }
    }

    /**
     * Updates only student-editable profile fields.
     *
     * The authority-controlled fields are intentionally excluded
     * from this HQL UPDATE statement.
     *
     * Therefore this operation cannot change:
     *
     * - studentId
     * - name
     * - phoneNumber
     * - courseId
     * - sessionId
     *
     * @param studentId authority-assigned student ID
     * @param email student's email
     * @param dateOfBirth student's date of birth
     * @param fatherName father's name
     * @param fatherPhoneNumber father's phone number
     * @param motherName mother's name
     * @param motherPhoneNumber mother's phone number
     * @return true if a student record was updated
     */
    @Override
    public boolean updateStudentProfile(
            String studentId,
            String email,
            String dateOfBirth,
            String fatherName,
            String fatherPhoneNumber,
            String motherName,
            String motherPhoneNumber) {

        try {

            Session session = sessionFactory.getCurrentSession();

            String hql =
                    "UPDATE Student SET "
                    + "email = :email, "
                    + "dateOfBirth = :dateOfBirth, "
                    + "fatherName = :fatherName, "
                    + "fatherPhoneNumber = :fatherPhoneNumber, "
                    + "motherName = :motherName, "
                    + "motherPhoneNumber = :motherPhoneNumber "
                    + "WHERE studentId = :studentId";

            int updatedRows = session.createMutationQuery(hql)
                    .setParameter("email", email)
                    .setParameter("dateOfBirth", dateOfBirth)
                    .setParameter("fatherName", fatherName)
                    .setParameter("fatherPhoneNumber", fatherPhoneNumber)
                    .setParameter("motherName", motherName)
                    .setParameter("motherPhoneNumber", motherPhoneNumber)
                    .setParameter("studentId", studentId)
                    .executeUpdate();

            return updatedRows > 0;

        } catch (Exception e) {

            throw new RuntimeException(
                    "Failed to update profile for student ID: "
                            + studentId,
                    e);
        }
    }

    /**
     * Updates the student's BCrypt password hash.
     *
     * The plain-text password is never sent to the database.
     *
     * @param studentId authority-assigned student ID
     * @param passwordHash BCrypt password hash
     * @param mustChangePassword whether the initial password must
     *                           still be changed
     * @return true if the password was updated
     */
    @Override
    public boolean updatePassword(
            String studentId,
            String passwordHash,
            boolean mustChangePassword) {

        try {

            Session session = sessionFactory.getCurrentSession();

            String hql =
                    "UPDATE Student SET "
                    + "passwordHash = :passwordHash, "
                    + "mustChangePassword = :mustChangePassword "
                    + "WHERE studentId = :studentId";

            int updatedRows = session.createMutationQuery(hql)
                    .setParameter("passwordHash", passwordHash)
                    .setParameter(
                            "mustChangePassword",
                            mustChangePassword)
                    .setParameter("studentId", studentId)
                    .executeUpdate();

            return updatedRows > 0;

        } catch (Exception e) {

            throw new RuntimeException(
                    "Failed to update password for student ID: "
                            + studentId,
                    e);
        }
    }
    /*Here implement student de-activation feature if any student leave the course/college
     * */
    @Override
    public boolean updateStudentStatus(
            String studentId,
            boolean active) {

        Session session = sessionFactory.getCurrentSession();

        String hql =
                "UPDATE Student s "
                + "SET s.active = :active "
                + "WHERE s.studentId = :studentId";

        int updatedRows = session.createMutationQuery(hql)
                .setParameter("active", active)
                .setParameter("studentId", studentId)
                .executeUpdate();

        return updatedRows > 0;
    }
    
    //roll and reg no adding
    
    @Override
    public boolean updateUniversityIdentifiers(
            Student student) {

        Session session = sessionFactory.getCurrentSession();

        String hql =
                "UPDATE Student s "
                + "SET s.universityRollNo = :roll, "
                + "s.universityRegistrationNo = :reg "
                + "WHERE s.studentId = :studentId "
                + "AND s.sessionId = :batch";

        int updatedRows = session.createMutationQuery(hql)
                .setParameter("roll", student.getUniversityRollNo())
                .setParameter("reg", student.getUniversityRegistrationNo())
                .setParameter("studentId", student.getStudentId())
                .setParameter("batch", student.getSessionId())
                .executeUpdate();

        return updatedRows > 0;
    }
    

	@Override
	public int promoteBatch(
	        String sessionId,
	        String courseId,
	        String currentSemesterId,
	        String nextSemesterId) {
	
	    /*
	     * HQL uses Java entity property names, NOT database column names.
	     *
	     * Student.hbm.xml maps:
	     *   sessionId        -> session_id
	     *   courseId         -> course_id
	     *   currentSemesterId -> current_semester_id
	     *   active           -> is_active
	     *
	     * The WHERE clause ensures:
	     * 1. Only the selected session is affected.
	     * 2. Only the selected course is affected.
	     * 3. Only students still in the selected semester are affected.
	     * 4. Inactive students are excluded.
	     * 5. NULL semester records are excluded automatically.
	     */
	    String hql =
	            "UPDATE Student s " +
	            "SET s.currentSemesterId = :nextSemesterId " +
	            "WHERE s.sessionId = :sessionId " +
	            "AND s.courseId = :courseId " +
	            "AND s.currentSemesterId = :currentSemesterId " +
	            "AND s.active = true";
	
	    return sessionFactory.getCurrentSession()
	            .createQuery(hql)
	            .setParameter("nextSemesterId", nextSemesterId)
	            .setParameter("sessionId", sessionId)
	            .setParameter("courseId", courseId)
	            .setParameter("currentSemesterId", currentSemesterId)
	            .executeUpdate();
	}


	@Override
	public int deactivateBatch(String sessionId, String courseId, String semesterId) {
	
	    String hql =
	        "UPDATE Student s " +
	        "SET s.active = false " +
	        "WHERE s.sessionId = :sessionId " +
	        "AND s.courseId = :courseId " +
	        "AND s.currentSemesterId = :semesterId " +
	        "AND s.active = true";
	
	    return sessionFactory
	            .getCurrentSession()
	            .createQuery(hql)
	            .setParameter("sessionId", sessionId)
	            .setParameter("courseId", courseId)
	            .setParameter("semesterId", semesterId)
	            .executeUpdate();
	}
	
	// NEW: Increment student's token version during logout
	@Override
	public void incrementTokenVersion(Student student) {

	    if (student == null
	            || student.getStudentId() == null
	            || student.getStudentId().trim().isEmpty()) {

	        throw new IllegalArgumentException(
	                "Student information is required");
	    }

	    Session session = sessionFactory.getCurrentSession();

	    String hql =
	            "UPDATE Student s "
	            + "SET s.tokenVersion = s.tokenVersion + 1 "
	            + "WHERE s.studentId = :studentId";

	    int updatedRows = session.createMutationQuery(hql)
	            .setParameter("studentId", student.getStudentId())
	            .executeUpdate();

	    if (updatedRows == 0) {
	        throw new IllegalArgumentException(
	                "Student not found: " + student.getStudentId());
	    }
	}
	

	
}