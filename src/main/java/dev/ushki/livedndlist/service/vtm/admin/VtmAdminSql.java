package dev.ushki.livedndlist.service.vtm.admin;

import java.util.function.Supplier;
import org.springframework.dao.DataAccessException;

/**
 * PostgreSQL can raise "cached plan must not change result type" after a table is dropped and
 * recreated under the same name (which the restore feature does). The broken connection is
 * evicted by the pool, so a single retry on a fresh connection is safe for read-only queries.
 */
final class VtmAdminSql {

  private VtmAdminSql() {
  }

  static <T> T retryOnStalePlan(Supplier<T> action) {
    try {
      return action.get();
    } catch (DataAccessException ex) {
      if (!isStalePlan(ex)) {
        throw ex;
      }
      return action.get();
    }
  }

  private static boolean isStalePlan(Throwable error) {
    Throwable current = error;
    while (current != null) {
      String message = current.getMessage();
      if (message != null && message.contains("cached plan must not change result type")) {
        return true;
      }
      current = current.getCause();
    }
    return false;
  }
}
