package com.smartqueue.service;

import com.smartqueue.dto.StaffDtos.CreateStaffRequest;
import com.smartqueue.dto.StaffDtos.StaffResponse;
import com.smartqueue.dto.StaffDtos.UpdateStaffRequest;
import com.smartqueue.entity.Counter;
import com.smartqueue.entity.Department;
import com.smartqueue.entity.Staff;
import com.smartqueue.entity.User;
import com.smartqueue.entity.enums.StaffStatus;
import com.smartqueue.entity.enums.UserRole;
import com.smartqueue.entity.enums.UserStatus;
import com.smartqueue.exception.BadRequestException;
import com.smartqueue.exception.ConflictException;
import com.smartqueue.exception.ResourceNotFoundException;
import com.smartqueue.repository.StaffRepository;
import com.smartqueue.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class StaffService {

    private final StaffRepository staffRepository;
    private final UserRepository userRepository;
    private final DepartmentService departmentService;
    private final CounterService counterService;
    private final PasswordEncoder passwordEncoder;

    public StaffService(
            StaffRepository staffRepository,
            UserRepository userRepository,
            DepartmentService departmentService,
            CounterService counterService,
            PasswordEncoder passwordEncoder) {
        this.staffRepository = staffRepository;
        this.userRepository = userRepository;
        this.departmentService = departmentService;
        this.counterService = counterService;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<StaffResponse> getAllStaff(Integer departmentId) {
        List<Staff> list = (departmentId != null)
                ? staffRepository.findByDepartment_DepartmentIdOrderByStaffIdAsc(departmentId)
                : staffRepository.findAll();
        return list.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public StaffResponse getStaffById(Integer id) {
        return toResponse(findOrThrow(id));
    }

    @Transactional
    public StaffResponse createStaff(CreateStaffRequest request) {
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("An account with this email already exists: " + email);
        }

        Department department = departmentService.findOrThrow(request.departmentId());
        Counter counter = resolveCounter(request.counterId(), department.getDepartmentId());

        User user = new User();
        user.setName(request.staffName().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setRole(UserRole.STAFF);
        user.setStatus(UserStatus.ACTIVE);
        User savedUser = userRepository.save(user);

        Staff staff = new Staff();
        staff.setUser(savedUser);
        staff.setDepartment(department);
        staff.setCounter(counter);
        staff.setStaffName(request.staffName().trim());
        staff.setPhone(request.phone());
        staff.setStatus(request.status() != null ? request.status() : StaffStatus.ACTIVE);

        return toResponse(staffRepository.save(staff));
    }

    @Transactional
    public StaffResponse updateStaff(Integer id, UpdateStaffRequest request) {
        Staff staff = findOrThrow(id);
        Department department = departmentService.findOrThrow(request.departmentId());
        Counter counter = resolveCounter(request.counterId(), department.getDepartmentId());

        staff.setStaffName(request.staffName().trim());
        staff.setDepartment(department);
        staff.setCounter(counter);
        staff.setPhone(request.phone());
        if (request.status() != null) {
            staff.setStatus(request.status());
        }

        User user = staff.getUser();
        user.setName(request.staffName().trim());
        if (request.userStatus() != null) {
            user.setStatus(request.userStatus());
        }
        userRepository.save(user);

        return toResponse(staffRepository.save(staff));
    }

    @Transactional
    public void deleteStaff(Integer id) {
        Staff staff = findOrThrow(id);
        User user = staff.getUser();
        staffRepository.delete(staff);
        // Deleting the staff user cascades / cleans up the auth account
        if (user != null && user.getRole() == UserRole.STAFF) {
            userRepository.delete(user);
        }
    }

    public Staff findOrThrow(Integer id) {
        return staffRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Staff not found with id: " + id));
    }

    private Counter resolveCounter(Integer counterId, Integer departmentId) {
        if (counterId == null) {
            return null;
        }
        Counter counter = counterService.findOrThrow(counterId);
        if (!counter.getDepartment().getDepartmentId().equals(departmentId)) {
            throw new BadRequestException("Counter does not belong to the selected department");
        }
        return counter;
    }

    private StaffResponse toResponse(Staff s) {
        return new StaffResponse(
                s.getStaffId(),
                s.getUser().getUserId(),
                s.getStaffName(),
                s.getUser().getEmail(),
                s.getDepartment().getDepartmentId(),
                s.getDepartment().getDepartmentName(),
                s.getCounter() != null ? s.getCounter().getCounterId() : null,
                s.getCounter() != null ? s.getCounter().getCounterName() : null,
                s.getPhone(),
                s.getStatus(),
                s.getUser().getStatus()
        );
    }
}
