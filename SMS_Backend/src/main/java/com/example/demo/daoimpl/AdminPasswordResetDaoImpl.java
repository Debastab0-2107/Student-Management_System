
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

import com.example.demo.dao.AdminPasswordResetDao;
import com.example.demo.model.AdminPasswordReset;

@Repository
public class AdminPasswordResetDaoImpl
        implements AdminPasswordResetDao {

    private final JdbcTemplate jdbcTemplate;

    public AdminPasswordResetDaoImpl(
            JdbcTemplate jdbcTemplate) {

        this.jdbcTemplate = jdbcTemplate;
    }

    // Convert database record into AdminPasswordReset object.
    private final RowMapper<AdminPasswordReset> rowMapper =
            (rs, rowNum) -> {

        AdminPasswordReset reset = new AdminPasswordReset();

        reset.setId(rs.getLong("id"));

        reset.setAdminUsername(
                rs.getString("admin_username"));

        reset.setTokenHash(
                rs.getString("token_hash"));

        reset.setExpiresAt(
                rs.getTimestamp("expires_at").toLocalDateTime());

        reset.setUsed(rs.getBoolean("used"));

        reset.setCreatedAt(
                rs.getTimestamp("created_at").toLocalDateTime());

        return reset;
    };

    @Override
    public void invalidatePreviousTokens(String adminUsername) {

        String sql =
                "UPDATE admin_password_reset_tokens "
                + "SET used = 1 "
                + "WHERE admin_username = ? AND used = 0";

        jdbcTemplate.update(sql, adminUsername);
    }

    @Override
    public void save(AdminPasswordReset resetToken) {

        String sql =
                "INSERT INTO admin_password_reset_tokens "
                + "(admin_username, token_hash, expires_at, used) "
                + "VALUES (?, ?, ?, ?)";

        KeyHolder keyHolder = new GeneratedKeyHolder();

        jdbcTemplate.update(connection -> {

            PreparedStatement statement =
                    connection.prepareStatement(
                            sql,
                            Statement.RETURN_GENERATED_KEYS);

            statement.setString(
                    1, resetToken.getAdminUsername());

            statement.setString(
                    2, resetToken.getTokenHash());

            statement.setTimestamp(
                    3, Timestamp.valueOf(
                            resetToken.getExpiresAt()));

            statement.setBoolean(4, false);

            return statement;

        }, keyHolder);

        if (keyHolder.getKey() != null) {

            resetToken.setId(
                    keyHolder.getKey().longValue());
        }
    }

    @Override
    public Optional<AdminPasswordReset> findValidToken(
            String tokenHash) {

        String sql =
                "SELECT id, admin_username, token_hash, "
                + "expires_at, used, created_at "
                + "FROM admin_password_reset_tokens "
                + "WHERE token_hash = ? "
                + "AND used = 0 "
                + "AND expires_at > CURRENT_TIMESTAMP";

        return jdbcTemplate.query(
                sql,
                rowMapper,
                tokenHash
        ).stream().findFirst();
    }

    @Override
    public boolean markAsUsed(Long id) {

        String sql =
                "UPDATE admin_password_reset_tokens "
                + "SET used = 1 "
                + "WHERE id = ? "
                + "AND used = 0 "
                + "AND expires_at > CURRENT_TIMESTAMP";

        return jdbcTemplate.update(sql, id) == 1;
    }
}
