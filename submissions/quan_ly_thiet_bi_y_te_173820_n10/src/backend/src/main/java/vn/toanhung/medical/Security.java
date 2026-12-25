package vn.toanhung.medical;

import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.auth0.jwt.exceptions.JWTVerificationException;
import com.auth0.jwt.interfaces.DecodedJWT;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.*;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.stereotype.*;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.server.ResponseStatusException;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.security.*;
import javax.crypto.*;
import javax.crypto.spec.*;
import java.time.*;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Configuration
class SecurityConfig {
  private static void sendAuthError(HttpServletResponse response,int status,String message) throws IOException {
    response.setStatus(status);
    response.setContentType("application/json;charset=UTF-8");
    response.setHeader("Cache-Control","no-store");
    response.getWriter().write("{\"error\":\""+message+"\"}");
  }
  @Bean PasswordEncoder encoder() { return new BCryptPasswordEncoder(12); }
  @Bean SecurityFilterChain security(HttpSecurity http, TokenFilter token) throws Exception {
    return http.csrf(c -> c.disable())
      .cors(c -> c.disable())
      .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
      .authorizeHttpRequests(a -> a
        .requestMatchers("/api/auth/login", "/actuator/health", "/error", "/", "/index.html", "/favicon.ico", "/assets/**").permitAll()
        .anyRequest().authenticated())
      .exceptionHandling(e -> e
        .authenticationEntryPoint((req,res,ex)->sendAuthError(res,401,"Phiên đăng nhập không hợp lệ hoặc hết hạn. Hãy đăng nhập lại."))
        .accessDeniedHandler((req,res,ex)->sendAuthError(res,403,"Không có quyền thực hiện thao tác này.")))
      .addFilterBefore(token, UsernamePasswordAuthenticationFilter.class)
      .build();
  }
}

@Component
class TokenService {
  private final Algorithm algorithm;
  TokenService(@Value("${app.jwt-secret}") String secret) {
    if(secret == null || secret.length() < 32) throw new IllegalStateException("Set JWT_SECRET to a random string of at least 32 characters");
    algorithm=Algorithm.HMAC256(secret);
  }
  String issue(UserAccount u) {
    return JWT.create().withIssuer("toan-hung-medical")
      .withSubject(u.id.toString()).withClaim("version",u.version)
      .withIssuedAt(new Date()).withExpiresAt(Date.from(Instant.now().plus(Duration.ofHours(8))))
      .sign(algorithm);
  }
  DecodedJWT verify(String token) {
    return JWT.require(algorithm).withIssuer("toan-hung-medical").build().verify(token);
  }
}

@Component
class TokenFilter extends OncePerRequestFilter {
  private final TokenService tokens;
  private final Users users;
  TokenFilter(TokenService tokens,Users users) { this.tokens=tokens; this.users=users; }
  @Override protected void doFilterInternal(HttpServletRequest req,HttpServletResponse res,FilterChain chain) throws ServletException,IOException {
    String h=req.getHeader("Authorization");
    if(h != null && h.startsWith("Bearer ")) {
      try {
        DecodedJWT token=tokens.verify(h.substring(7));
        Long id=Long.parseLong(token.getSubject());
        UserAccount u=users.findById(id).orElse(null);
        if(u!=null && u.enabled && Objects.equals(token.getClaim("version").asLong(),u.version)) {
          boolean allowed=!u.mustChangePassword || req.getRequestURI().equals("/api/auth/change-password") || req.getRequestURI().equals("/api/auth/me") || req.getRequestURI().equals("/api/auth/logout");
          if(!allowed) {
            res.sendError(403,"Must change initial password before use"); return;
          }
          var auth=new UsernamePasswordAuthenticationToken(u,null,List.of(new SimpleGrantedAuthority("ROLE_"+u.role.name())));
          SecurityContextHolder.getContext().setAuthentication(auth);
        }
      } catch(JWTVerificationException | NumberFormatException ignored) { }
    }
    try { chain.doFilter(req,res); }
    finally { SecurityContextHolder.clearContext(); }
  }
}

@Component
class Current {
  private final Assignments assignments;
  private final Grants grants;
  private final RepairTickets repairs;
  private final ServiceTasks tasks;
  Current(Assignments assignments,Grants grants,RepairTickets repairs,ServiceTasks tasks) {
    this.assignments=assignments; this.grants=grants;this.repairs=repairs;this.tasks=tasks;
  }
  UserAccount user() {
    Authentication a=SecurityContextHolder.getContext().getAuthentication();
    if(a==null || !(a.getPrincipal() instanceof UserAccount u)) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Chưa đăng nhập");
    return u;
  }
  Role role(){return user().role;}
  boolean is(Role... roles) { for(Role r:roles) if(role()==r)return true; return false; }
  void require(Role... roles) { if(!is(roles))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Không có quyền thực hiện"); }
  boolean canRoom(Long room) {
    if(is(Role.DIRECTOR,Role.VTTB_HEAD,Role.VTTB_STAFF))return true;
    if(!is(Role.CLINIC_STAFF))return false;
    return allowedRooms().contains(room);
  }
  void requireRoom(Long room) { if(!canRoom(room))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Không thuộc phòng được phân công"); }
  Set<Long> allowedRooms() {
    Set<Long> ids=new HashSet<>();
    Instant now=Instant.now();
    LocalDate today=LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));
    for(RoomAssignment a:assignments.current(user().id,today))ids.add(a.room.id);
    // An overnight shift starting yesterday still authorizes its room until the shift ends.
    LocalDate yesterday=today.minusDays(1);
    for(RoomAssignment a:assignments.current(user().id,yesterday)){
      if(!a.shift.endsAt.isAfter(a.shift.startsAt)
         && !now.isBefore(ShiftIntervals.start(yesterday,a.shift))
         && now.isBefore(ShiftIntervals.finish(yesterday,a.shift)))ids.add(a.room.id);
    }
    for(TemporaryGrant g:grants.active(user().id,now))ids.add(g.room.id);
    return ids;
  }
  boolean canDevice(Device d) {
    if(is(Role.DIRECTOR,Role.ACCOUNTANT,Role.VTTB_HEAD,Role.VTTB_STAFF))return true;
    if(is(Role.CLINIC_STAFF))return d.room!=null && canRoom(d.room.id);
    if(is(Role.TECHNICIAN))return tasks.findAll().stream().anyMatch(t->t.device.id.equals(d.id) && t.assignedTo.id.equals(user().id))
      || repairs.findByDeviceId(d.id).stream().anyMatch(t->t.assignedTo!=null && t.assignedTo.id.equals(user().id));
    return false;
  }
  void requireDevice(Device d) { if(!canDevice(d))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Không có quyền xem thiết bị"); }
}

@Component
class IdentityCrypto {
  private final SecretKeySpec key;
  private final SecureRandom random=new SecureRandom();
  IdentityCrypto(@Value("${app.identity-key}") String encoded) {
    byte[] decoded;
    try { decoded=Base64.getDecoder().decode(encoded); }
    catch(Exception e){throw new IllegalStateException("IDENTITY_KEY must be base64 of exactly 32 random bytes",e);}
    if(decoded.length!=32)throw new IllegalStateException("IDENTITY_KEY must be base64 of exactly 32 random bytes");
    key=new SecretKeySpec(decoded,"AES");
  }
  String encrypt(String text) {
    if(text==null || text.isBlank())return null;
    try {
      byte[] nonce=new byte[12];random.nextBytes(nonce);
      Cipher cipher=Cipher.getInstance("AES/GCM/NoPadding");
      cipher.init(Cipher.ENCRYPT_MODE,key,new GCMParameterSpec(128,nonce));
      byte[] encrypted=cipher.doFinal(text.getBytes(StandardCharsets.UTF_8));
      byte[] value=new byte[nonce.length+encrypted.length];
      System.arraycopy(nonce,0,value,0,nonce.length);
      System.arraycopy(encrypted,0,value,nonce.length,encrypted.length);
      return Base64.getEncoder().encodeToString(value);
    } catch(Exception e){throw new IllegalStateException("Cannot encrypt identity",e);}
  }
  String decrypt(String text) {
    if(text==null)return null;
    try {
      byte[] value=Base64.getDecoder().decode(text);
      Cipher cipher=Cipher.getInstance("AES/GCM/NoPadding");
      cipher.init(Cipher.DECRYPT_MODE,key,new GCMParameterSpec(128,Arrays.copyOfRange(value,0,12)));
      return new String(cipher.doFinal(value,12,value.length-12),StandardCharsets.UTF_8);
    } catch(Exception e){throw new IllegalStateException("Cannot decrypt identity",e);}
  }
}

// Online guessing defense, especially for short one-use initial passwords.
@Component
class LoginThrottle {
  private static final int MAX_FAILURES=5;
  private static final Duration BLOCK_TIME=Duration.ofMinutes(15);
  private final ConcurrentHashMap<String,Attempt> attempts=new ConcurrentHashMap<>();
  private record Attempt(int failed,Instant blockedUntil) {}
  private String key(String code){return code.trim().toLowerCase(Locale.ROOT);}
  void check(String code){
    Attempt a=attempts.get(key(code));
    if(a!=null && a.blockedUntil()!=null&&Instant.now().isBefore(a.blockedUntil()))
      throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,"Thử đăng nhập quá nhiều lần. Vui lòng thử lại sau 15 phút.");
  }
  void failure(String code){
    Instant now=Instant.now();
    attempts.compute(key(code),(k,old)->{
      int next=(old==null||old.blockedUntil()!=null&&!now.isBefore(old.blockedUntil()))?1:old.failed()+1;
      return new Attempt(next,next>=MAX_FAILURES?now.plus(BLOCK_TIME):null);
    });
    // Avoid unbounded memory on arbitrary nonexistent employee codes.
    if(attempts.size()>5000){
      attempts.entrySet().removeIf(e->e.getValue().blockedUntil()!=null&&Instant.now().isAfter(e.getValue().blockedUntil()));
    }
  }
  void success(String code){attempts.remove(key(code));}
}

@Component
class DirectorBootstrap implements ApplicationRunner {
  private final Users users;
  private final PasswordEncoder encoder;
  private final String code,name,password;
  DirectorBootstrap(Users users,PasswordEncoder encoder,
    @Value("${app.bootstrap.code}") String code,@Value("${app.bootstrap.name}") String name,
    @Value("${app.bootstrap.password}") String password) {
    this.users=users;this.encoder=encoder;this.code=code;this.name=name;this.password=password;
  }
  @Override @Transactional public void run(org.springframework.boot.ApplicationArguments args) {
    long directors=users.countByRole(Role.DIRECTOR);
    if(directors>1)throw new IllegalStateException("Multiple director accounts detected");
    if(directors==1)return; // One-time initialization can never create a second director.
    if(users.count()!=0)throw new IllegalStateException("Users exist but the original director is missing");
    if(code.isBlank()||name.isBlank()||password.length()<12)
      throw new IllegalStateException("First start requires BOOTSTRAP_DIRECTOR_CODE, NAME and strong PASSWORD (12+ chars)");
    UserAccount u=new UserAccount();u.code=code.trim();u.fullName=name.trim();u.role=Role.DIRECTOR;
    u.passwordHash=encoder.encode(password);u.mustChangePassword=true;
    users.save(u);
  }
}
