
package com.example.demo.daoimpl;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.sql.Timestamp;
import java.util.Optional;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import com.example.demo.dao.FacultyPasswordResetDao;
import com.example.demo.model.FacultyPasswordReset;

@Repository
public class FacultyPasswordResetDaoImpl
        implements FacultyPasswordResetDao {

    private final JdbcTemplate jdbcTemplate;

    public FacultyPasswordResetDaoImpl(
            JdbcTemplate jdbcTemplate) {

        this.jdbcTemplate = jdbcTemplate;
    }

    // Maps database records to FacultyPasswordReset objects.
    private final RowMapper<FacultyPasswordReset> rowMapper =
            (rs, rowNum) -> {

                FacultyPasswordReset reset =
                        new FacultyPasswordReset();

                reset.setId(rs.getLong("id"));
                reset.setTeacherId(rs.getString("teacher_id"));
                reset.setTokenHash(rs.getString("token_hash"));

                reset.setExpiresAt(
                        rs.getTimestamp("expires_at")
                                .toLocalDateTime());

                reset.setUsed(rs.getBoolean("used"));

                reset.setCreatedAt(
                        rs.getTimestamp("created_at")
                                .toLocalDateTime());

                return reset;
            };

    @Override
    public void invalidatePreviousTokens(String teacherId) {

        String sql =
                "UPDATE faculty_password_reset_tokens " +
                "SET used = 1 " +
                "WHERE teacher_id = ? AND used = 0";

        jdbcTemplate.update(sql, teacherId);
    }

    @Override
    public void save(FacultyPasswordReset resetToken) {

        String sql =
                "INSERT INTO faculty_password_reset_tokens " +
                "(teacher_id, token_hash, expires_at, used) " +
                "VALUES (?, ?, ?, ?)";

        KeyHolder keyHolder = new GeneratedKeyHolder();

        jdbcTemplate.update(connection -> {

            PreparedStatement statement =
                    connection.prepareStatement(
                            sql,
                            Statement.RETURN_GENERATED_KEYS);

            statement.setString(
                    1, resetToken.getTeacherId());

            statement.setString(
                    2, resetToken.getTokenHash());

            statement.setTimestamp(
                    3, Timestamp.valueOf(
                            resetToken.getExpiresAt()));

            statement.setBoolean(
                    4, false);

            return statement;

        }, keyHolder);

        if (keyHolder.getKey() != null) {
            resetToken.setId(
                    keyHolder.getKey().longValue());
        }
    }

    @Override
    public Optional<FacultyPasswordReset> findValidToken(
            String tokenHash) {

        String sql =
                "SELECT id, teacher_id, token_hash, " +
                "expires_at, used, created_at " +
                "FROM faculty_password_reset_tokens " +
                "WHERE token_hash = ? " +
                "AND used = 0 " +
                "AND expires_at > CURRENT_TIMESTAMP";

        return jdbcTemplate.query(
                sql,
                rowMapper,
                tokenHash
        ).stream().findFirst();
    }

    @Override
    public boolean markAsUsed(Long id) {

        String sql =
                "UPDATE faculty_password_reset_tokens " +
                "SET used = 1 " +
                "WHERE id = ? " +
                "AND used = 0 " +
                "AND expires_at > CURRENT_TIMESTAMP";

        return jdbcTemplate.update(sql, id) == 1;
    }
    

    @Override
    public boolean hasCredentials(String teacherId) {

        String sql =
                "SELECT COUNT(*) FROM teacher_credentials " +
                "WHERE teacher_id = ?";

        Integer count = jdbcTemplate.queryForObject(
                sql,
                Integer.class,
                teacherId
        );

        return count != null && count > 0;
    }

    @Override
    public int updatePassword(
            String teacherId,
            String newPasswordHash) {

        String sql =
                "UPDATE teacher_credentials tc " +
                "JOIN faculty f ON f.teacher_id = tc.teacher_id " +
                "SET tc.password_hash = ?, " +
                "tc.must_change_password = 0 " +
                "WHERE tc.teacher_id = ? AND f.status = 1";

        return jdbcTemplate.update(
                sql,
                newPasswordHash,
                teacherId
        );
    }

}
