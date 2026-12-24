package com.smartqueue.service;

import com.smartqueue.dto.DepartmentDtos.DepartmentRequest;
import com.smartqueue.dto.DepartmentDtos.DepartmentResponse;
import com.smartqueue.entity.Department;
import com.smartqueue.entity.TokenSetting;
import com.smartqueue.entity.enums.DepartmentStatus;
import com.smartqueue.entity.enums.ResetType;
import com.smartqueue.exception.ConflictException;
import com.smartqueue.exception.ResourceNotFoundException;
import com.smartqueue.repository.DepartmentRepository;
import com.smartqueue.repository.TokenSettingRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final TokenSettingRepository tokenSettingRepository;

    public DepartmentService(
            DepartmentRepository departmentRepository,
            TokenSettingRepository tokenSettingRepository) {
        this.departmentRepository = departmentRepository;
        this.tokenSettingRepository = tokenSettingRepository;
    }

    @Transactional(readOnly = true)
    public List<DepartmentResponse> getAllDepartments() {
        return departmentRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public DepartmentResponse getDepartmentById(Integer id) {
        return toResponse(findOrThrow(id));
    }

    @Transactional
    public DepartmentResponse createDepartment(DepartmentRequest request) {
        String name = request.departmentName().trim();
        if (departmentRepository.existsByDepartmentNameIgnoreCase(name)) {
            throw new ConflictException("Department already exists: " + name);
        }

        Department department = new Department();
        department.setDepartmentName(name);
        department.setDescription(request.description());
        department.setStatus(request.status() != null ? request.status() : DepartmentStatus.ACTIVE);
        Department saved = departmentRepository.save(department);

        String prefix = resolvePrefix(request.tokenPrefix(), name, saved.getDepartmentId());
        if (tokenSettingRepository.existsByTokenPrefixIgnoreCase(prefix)) {
            throw new ConflictException("Token prefix already in use: " + prefix);
        }
        TokenSetting setting = new TokenSetting();
        setting.setDepartment(saved);
        setting.setTokenPrefix(prefix);
        setting.setCurrentNumber(0);
        setting.setResetType(ResetType.DAILY);
        tokenSettingRepository.save(setting);

        return toResponse(saved);
    }

    @Transactional
    public DepartmentResponse updateDepartment(Integer id, DepartmentRequest request) {
        Department department = findOrThrow(id);
        String name = request.departmentName().trim();
        if (!department.getDepartmentName().equalsIgnoreCase(name)
                && departmentRepository.existsByDepartmentNameIgnoreCase(name)) {
            throw new ConflictException("Department already exists: " + name);
        }

        department.setDepartmentName(name);
        department.setDescription(request.description());
        if (request.status() != null) {
            department.setStatus(request.status());
        }
        Department saved = departmentRepository.save(department);

        if (request.tokenPrefix() != null && !request.tokenPrefix().isBlank()) {
            String newPrefix = request.tokenPrefix().trim().toUpperCase();
            TokenSetting setting = tokenSettingRepository.findByDepartment_DepartmentId(id)
                    .orElseGet(() -> {
                        TokenSetting ts = new TokenSetting();
                        ts.setDepartment(saved);
                        ts.setCurrentNumber(0);
                        ts.setResetType(ResetType.DAILY);
                        return ts;
                    });
            if (!newPrefix.equalsIgnoreCase(setting.getTokenPrefix())
                    && tokenSettingRepository.existsByTokenPrefixIgnoreCase(newPrefix)) {
                throw new ConflictException("Token prefix already in use: " + newPrefix);
            }
            setting.setTokenPrefix(newPrefix);
            tokenSettingRepository.save(setting);
        }

        return toResponse(saved);
    }

    @Transactional
    public void deleteDepartment(Integer id) {
        Department department = findOrThrow(id);
        departmentRepository.delete(department);
    }

    public Department findOrThrow(Integer id) {
        return departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + id));
    }

    private String resolvePrefix(String requestedPrefix, String departmentName, Integer departmentId) {
        if (requestedPrefix != null && !requestedPrefix.isBlank()) {
            return requestedPrefix.trim().toUpperCase();
        }
        String letters = departmentName.replaceAll("[^A-Za-z]", "").toUpperCase();
        if (letters.length() >= 2) {
            String candidate = letters.substring(0, 2);
            if (!tokenSettingRepository.existsByTokenPrefixIgnoreCase(candidate)) {
                return candidate;
            }
        }
        return "D" + departmentId;
    }

    private DepartmentResponse toResponse(Department d) {
        String prefix = tokenSettingRepository.findByDepartment_DepartmentId(d.getDepartmentId())
                .map(TokenSetting::getTokenPrefix)
                .orElse(null);
        return new DepartmentResponse(
                d.getDepartmentId(),
                d.getDepartmentName(),
                d.getDescription(),
                d.getStatus(),
                prefix,
                d.getCreatedAt()
        );
    }
}
