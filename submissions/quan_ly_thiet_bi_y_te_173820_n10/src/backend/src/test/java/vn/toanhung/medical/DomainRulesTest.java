package vn.toanhung.medical;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class DomainRulesTest {
  @Test void warehouseAndRoomKeysAreDistinct() {
    assertEquals("WAREHOUSE",StockLedger.key(null));
    assertEquals("ROOM:12",StockLedger.key(12L));
    assertNotEquals(StockLedger.key(1L),StockLedger.key(2L));
  }
  @Test void responseMappingsKeepNullValuesWithoutThrowing() {
    var row=App.m("name","A","unassignedRoom",null);
    assertEquals(2,row.size());
    assertNull(row.get("unassignedRoom"));
  }
  @Test void noRoleDuplicates() {
    assertEquals(6,Role.values().length);
    assertNotEquals(Role.DIRECTOR,Role.ACCOUNTANT);
  }
}
