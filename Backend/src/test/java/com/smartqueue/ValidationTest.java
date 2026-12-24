package com.smartqueue;

import com.smartqueue.dto.AuthDtos;
import com.smartqueue.dto.DepartmentDtos;
import com.smartqueue.dto.PatientDtos;
import com.smartqueue.dto.TokenDtos;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;

class ValidationTest {

    private static Validator validator;

    @BeforeAll
    static void setUpValidator() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
    }

    @Test
    void loginRequestRejectsInvalidEmailAndBlankPassword() {
        AuthDtos.LoginRequest invalid = new AuthDtos.LoginRequest("not-an-email", "");
        Set<ConstraintViolation<AuthDtos.LoginRequest>> violations = validator.validate(invalid);
        assertThat(violations).hasSize(2);
    }

    @Test
    void departmentRequestRejectsBlankName() {
        DepartmentDtos.DepartmentRequest req = new DepartmentDtos.DepartmentRequest("  ", "desc", null, "GC");
        Set<ConstraintViolation<DepartmentDtos.DepartmentRequest>> violations = validator.validate(req);
        assertThat(violations).isNotEmpty();
    }

    @Test
    void patientRequestRejectsShortMobileNumber() {
        PatientDtos.PatientRequest req = new PatientDtos.PatientRequest("Arun", "123");
        Set<ConstraintViolation<PatientDtos.PatientRequest>> violations = validator.validate(req);
        assertThat(violations).isNotEmpty();
    }

    @Test
    void tokenCreateRejectsMissingDepartmentId() {
        TokenDtos.CreateTokenRequest req = new TokenDtos.CreateTokenRequest(null, "Arun", "9876543210", null, null, null);
        Set<ConstraintViolation<TokenDtos.CreateTokenRequest>> violations = validator.validate(req);
        assertThat(violations).hasSize(1);
    }
}
