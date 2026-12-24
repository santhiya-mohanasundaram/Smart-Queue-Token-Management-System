package com.smartqueue;

import com.smartqueue.dto.QueueDtos.CallNextRequest;
import com.smartqueue.dto.TokenDtos.CreateTokenRequest;
import com.smartqueue.dto.TokenDtos.TokenResponse;
import com.smartqueue.entity.*;
import com.smartqueue.entity.enums.*;
import com.smartqueue.exception.ConflictException;
import com.smartqueue.repository.*;
import com.smartqueue.security.UserPrincipal;
import com.smartqueue.service.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TokenAndQueueServiceTest {

    @Mock private TokenRepository tokenRepository;
    @Mock private TokenSettingRepository tokenSettingRepository;
    @Mock private PatientRepository patientRepository;
    @Mock private QueueHistoryRepository queueHistoryRepository;
    @Mock private CounterRepository counterRepository;
    @Mock private StaffRepository staffRepository;
    @Mock private DepartmentService departmentService;
    @Mock private CounterService counterService;
    @Mock private DoctorService doctorService;

    private TokenService tokenService;
    private QueueService queueService;

    private Department generalDept;
    private Counter counter1;
    private Counter counter2;
    private Patient patient;
    private UserPrincipal adminPrincipal;
    private UserPrincipal staffPrincipal;
    private Staff staff1;

    @BeforeEach
    void setUp() {
        tokenService = new TokenService(
                tokenRepository, tokenSettingRepository, patientRepository,
                queueHistoryRepository, departmentService, doctorService);
        ReflectionTestUtils.setField(tokenService, "tokenSeparator", "");
        ReflectionTestUtils.setField(tokenService, "defaultWaitMinutes", 10);

        queueService = new QueueService(
                tokenRepository, queueHistoryRepository, counterRepository,
                staffRepository, departmentService, counterService, doctorService, tokenService);
        ReflectionTestUtils.setField(queueService, "defaultWaitMinutes", 10);

        generalDept = new Department();
        generalDept.setDepartmentId(1);
        generalDept.setDepartmentName("General Consultation");
        generalDept.setStatus(DepartmentStatus.ACTIVE);

        counter1 = new Counter();
        counter1.setCounterId(1);
        counter1.setCounterName("Counter 1");
        counter1.setDepartment(generalDept);
        counter1.setStatus(CounterStatus.AVAILABLE);

        counter2 = new Counter();
        counter2.setCounterId(2);
        counter2.setCounterName("Counter 2");
        counter2.setDepartment(generalDept);
        counter2.setStatus(CounterStatus.AVAILABLE);

        patient = new Patient();
        patient.setPatientId(10);
        patient.setPatientName("Arjun Kumar");
        patient.setMobileNumber("9876543210");

        User adminUser = new User();
        adminUser.setUserId(1);
        adminUser.setName("Admin");
        adminUser.setEmail("admin@hospital.example");
        adminUser.setPassword("hashed");
        adminUser.setRole(UserRole.ADMIN);
        adminUser.setStatus(UserStatus.ACTIVE);
        adminPrincipal = new UserPrincipal(adminUser);

        User staffUser = new User();
        staffUser.setUserId(2);
        staffUser.setName("Anitha R.");
        staffUser.setEmail("staff@hospital.example");
        staffUser.setPassword("hashed");
        staffUser.setRole(UserRole.STAFF);
        staffUser.setStatus(UserStatus.ACTIVE);
        staffPrincipal = new UserPrincipal(staffUser);

        staff1 = new Staff();
        staff1.setStaffId(1);
        staff1.setUser(staffUser);
        staff1.setDepartment(generalDept);
        staff1.setCounter(counter1);
        staff1.setStaffName("Anitha R.");
        staff1.setStatus(StaffStatus.ACTIVE);
    }

    @Test
    void generateToken_createsSequentialNumberAndSkipsExistingDuplicates() {
        TokenSetting setting = new TokenSetting();
        setting.setDepartment(generalDept);
        setting.setTokenPrefix("GC");
        setting.setCurrentNumber(0);
        setting.setResetType(ResetType.DAILY);

        when(departmentService.findOrThrow(1)).thenReturn(generalDept);
        when(patientRepository.save(any(Patient.class))).thenReturn(patient);
        when(tokenSettingRepository.findByDepartmentIdForUpdate(1)).thenReturn(Optional.of(setting));
        // Simulate GC001 already existing -> must automatically advance to GC002
        when(tokenRepository.existsByDepartment_DepartmentIdAndTokenDateAndTokenNumber(
                eq(1), any(LocalDate.class), eq("GC001"))).thenReturn(true);
        when(tokenRepository.existsByDepartment_DepartmentIdAndTokenDateAndTokenNumber(
                eq(1), any(LocalDate.class), eq("GC002"))).thenReturn(false);
        when(tokenRepository.findMaxWaitingQueuePosition(eq(1), any(LocalDate.class))).thenReturn(1);
        when(tokenRepository.save(any(Token.class))).thenAnswer(inv -> {
            Token t = inv.getArgument(0);
            t.setTokenId(100);
            return t;
        });

        CreateTokenRequest req = new CreateTokenRequest(
                null, "Arjun Kumar", "9876543210", 1, null, AppointmentType.WALK_IN);
        TokenResponse resp = tokenService.generateToken(req);

        assertEquals("GC002", resp.tokenNumber());
        assertEquals(TokenStatus.WAITING, resp.tokenStatus());
        assertEquals(2, resp.queuePosition());
        assertEquals(20, resp.estimatedWaitingTime());
        assertEquals(2, setting.getCurrentNumber());
        verify(queueHistoryRepository).save(any(QueueHistory.class));
    }

    @Test
    void callNextPatient_transitionsWaitingToServingAndMarksCounterBusy() {
        Token waiting = new Token();
        waiting.setTokenId(5);
        waiting.setTokenNumber("GC001");
        waiting.setPatient(patient);
        waiting.setDepartment(generalDept);
        waiting.setTokenStatus(TokenStatus.WAITING);
        waiting.setQueuePosition(1);
        waiting.setTokenDate(LocalDate.now());

        when(departmentService.findOrThrow(1)).thenReturn(generalDept);
        when(counterService.findOrThrow(1)).thenReturn(counter1);
        when(staffRepository.findByUser_UserId(2)).thenReturn(Optional.of(staff1));
        when(tokenRepository.existsByCounter_CounterIdAndTokenStatus(1, TokenStatus.SERVING)).thenReturn(false);
        when(tokenRepository.findEligibleWaitingTokensForUpdate(eq(1), any(LocalDate.class), eq(TokenStatus.WAITING)))
                .thenReturn(List.of(waiting));
        when(tokenRepository.save(any(Token.class))).thenAnswer(inv -> inv.getArgument(0));

        TokenResponse resp = queueService.callNextPatient(new CallNextRequest(1, 1, null), staffPrincipal);

        assertEquals(TokenStatus.SERVING, resp.tokenStatus());
        assertEquals("Counter 1", resp.counterName());
        assertNotNull(resp.calledAt());
        assertEquals(CounterStatus.BUSY, counter1.getStatus());
        verify(queueHistoryRepository).save(any(QueueHistory.class));
    }

    @Test
    void callNextPatient_rejectsWhenCounterAlreadyServing() {
        when(departmentService.findOrThrow(1)).thenReturn(generalDept);
        when(counterService.findOrThrow(1)).thenReturn(counter1);
        when(tokenRepository.existsByCounter_CounterIdAndTokenStatus(1, TokenStatus.SERVING)).thenReturn(true);

        assertThrows(ConflictException.class,
                () -> queueService.callNextPatient(new CallNextRequest(1, 1, null), adminPrincipal));
    }

    @Test
    void callNextPatient_deniesStaffCallingForUnassignedCounter() {
        when(departmentService.findOrThrow(1)).thenReturn(generalDept);
        when(counterService.findOrThrow(2)).thenReturn(counter2);
        when(staffRepository.findByUser_UserId(2)).thenReturn(Optional.of(staff1));

        assertThrows(AccessDeniedException.class,
                () -> queueService.callNextPatient(new CallNextRequest(1, 2, null), staffPrincipal));
    }

    @Test
    void completeAndSkip_enforceServingStatusAndFreeCounter() {
        Token serving = new Token();
        serving.setTokenId(7);
        serving.setTokenNumber("GC003");
        serving.setPatient(patient);
        serving.setDepartment(generalDept);
        serving.setCounter(counter1);
        serving.setTokenStatus(TokenStatus.SERVING);
        serving.setTokenDate(LocalDate.now());
        counter1.setStatus(CounterStatus.BUSY);

        when(tokenRepository.findByIdForUpdate(7)).thenReturn(Optional.of(serving));
        when(tokenRepository.save(any(Token.class))).thenAnswer(inv -> inv.getArgument(0));

        TokenResponse completed = queueService.completeToken(7, adminPrincipal);
        assertEquals(TokenStatus.COMPLETED, completed.tokenStatus());
        assertNotNull(completed.completedAt());
        assertEquals(CounterStatus.AVAILABLE, counter1.getStatus());

        // Attempting to skip an already COMPLETED token must fail
        assertThrows(ConflictException.class, () -> queueService.skipToken(7, adminPrincipal));
    }

    @Test
    void skipToken_transitionsServingToSkipped() {
        Token serving = new Token();
        serving.setTokenId(8);
        serving.setTokenNumber("GC004");
        serving.setPatient(patient);
        serving.setDepartment(generalDept);
        serving.setCounter(counter1);
        serving.setTokenStatus(TokenStatus.SERVING);
        serving.setTokenDate(LocalDate.now());
        counter1.setStatus(CounterStatus.BUSY);

        when(tokenRepository.findByIdForUpdate(8)).thenReturn(Optional.of(serving));
        when(tokenRepository.save(any(Token.class))).thenAnswer(inv -> inv.getArgument(0));

        TokenResponse skipped = queueService.skipToken(8, adminPrincipal);
        assertEquals(TokenStatus.SKIPPED, skipped.tokenStatus());
        assertNotNull(skipped.completedAt());
        assertEquals(CounterStatus.AVAILABLE, counter1.getStatus());
    }
}
