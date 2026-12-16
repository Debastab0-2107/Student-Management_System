
package com.example.demo.config;

import java.util.Properties;

import javax.sql.DataSource;

import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;
import org.springframework.context.annotation.Bean;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.EnableTransactionManagement;
import org.springframework.orm.jpa.hibernate.HibernateTransactionManager;
import org.springframework.orm.jpa.hibernate.SpringSessionContext;

/**
 * Configures the native Hibernate SessionFactory and Spring transaction
 * management for the Student Management System.
 *
 * Existing Hibernate XML mappings are retained.
 */
@org.springframework.context.annotation.Configuration
@EnableTransactionManagement
public class HibernateConfig {

    /**
     * Builds the Hibernate SessionFactory using the configured DataSource.
     */
    @Bean
    public SessionFactory sessionFactory(DataSource dataSource) {

        Properties properties = new Properties();

        properties.put("hibernate.connection.datasource", dataSource);

        properties.put(
                "hibernate.dialect",
                "org.hibernate.dialect.MySQLDialect"
        );

        properties.put("hibernate.show_sql", "true");
        properties.put("hibernate.format_sql", "true");
        properties.put("hibernate.hbm2ddl.auto", "none");

        // Connect Hibernate's current session to Spring transactions.
        properties.put(
                "hibernate.current_session_context_class",
                SpringSessionContext.class.getName()
        );

        Configuration configuration = new Configuration();
        configuration.setProperties(properties);

        // Existing Hibernate mapping resources.
        configuration.addResource("Faculty.hbm.xml");
        configuration.addResource("Student.hbm.xml");
        configuration.addResource("Subject.hbm.xml");
        configuration.addResource("Marks.hbm.xml");

        // Corrected CA Marks mapping filename.
        configuration.addResource("CAMarks.hbm.xml");

        configuration.addResource("SubjectTeacherAssignment.hbm.xml");
        configuration.addResource("AdminCredentials.hbm.xml");

        // For student marks upload by Excel sheet.
        configuration.addResource("StudentSubjectResult.hbm.xml");
        configuration.addResource("StudentSemesterResult.hbm.xml");

        // Admin-only To-Do List (owner = authenticated admin username).
        configuration.addResource("AdminTodoTask.hbm.xml");

        // Faculty/Student To-Do Lists (owner = authenticated teacher_id / student_id).
        configuration.addResource("FacultyTodoTask.hbm.xml");
        configuration.addResource("StudentTodoTask.hbm.xml");

        return configuration.buildSessionFactory();
    }

    /**
     * Creates the Spring transaction manager for JDBC operations.
     */
    @Bean
    public PlatformTransactionManager transactionManager(
            SessionFactory sessionFactory) {

        return new HibernateTransactionManager(sessionFactory);
    }
}
