package vn.toanhung.medical;

import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;
import static org.junit.jupiter.api.Assertions.*;

class LoginThrottleTest {
  @Test void blocksAfterFiveFailuresAndCanResetAfterSuccess(){
    LoginThrottle throttle=new LoginThrottle();
    for(int i=0;i<5;i++){throttle.check("NV0001");throttle.failure("NV0001");}
    assertThrows(ResponseStatusException.class,()->throttle.check("NV0001"));
    throttle.success("NV0001");
    assertDoesNotThrow(()->throttle.check("NV0001"));
  }
}
