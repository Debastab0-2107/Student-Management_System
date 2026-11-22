package com.example.demo.util;
import java.math.BigDecimal;
import org.springframework.stereotype.Component;
import com.example.demo.exception.SemesterResultValidationException;

@Component
public final class MarksPolicy {
	
	 private static final BigDecimal THEORY_MAX =
	            new BigDecimal("50");

	    private static final BigDecimal PRACTICAL_MAX =
	            new BigDecimal("30");

	    private static final BigDecimal CA_MAX =
	            new BigDecimal("20");

	    private static final BigDecimal THEORY_PASS =
	            new BigDecimal("15");

	    private static final BigDecimal PRACTICAL_PASS =
	            new BigDecimal("9");

	    public void validateMarks(
	            BigDecimal theory,
	            BigDecimal practical,
	            BigDecimal ca) {

	        if (theory == null || practical == null || ca == null) {
	            throw new SemesterResultValidationException(
	                    "Theory, Practical and CA marks are required.");
	        }

	        validateRange(theory, BigDecimal.ZERO, THEORY_MAX, "Theory");
	        validateRange(practical, BigDecimal.ZERO, PRACTICAL_MAX, "Practical");
	        validateRange(ca, BigDecimal.ZERO, CA_MAX, "CA");
	    }

	    public void validateTotal(
	            BigDecimal theory,
	            BigDecimal practical,
	            BigDecimal ca,
	            BigDecimal excelTotal) {

	        BigDecimal expected = theory.add(practical).add(ca);

	        if (excelTotal == null ||
	                expected.compareTo(excelTotal) != 0) {

	            throw new SemesterResultValidationException(
	                    "Incorrect Total. Expected: " + expected
	                    + ", Excel contains: " + excelTotal);
	        }
	    }

	    public void validateStatus(
	            BigDecimal theory,
	            BigDecimal practical,
	            String excelStatus) {

	        boolean theoryFailed =
	                theory.compareTo(THEORY_PASS) < 0;

	        boolean practicalFailed =
	                practical.compareTo(PRACTICAL_PASS) < 0;

	        String expectedStatus;

	        if (theoryFailed && practicalFailed) {
	            expectedStatus = "F(TH+PR)";
	        } else if (theoryFailed) {
	            expectedStatus = "F(TH)";
	        } else if (practicalFailed) {
	            expectedStatus = "F(PR)";
	        } else {
	            expectedStatus = "P";
	        }

	        if (excelStatus == null ||
	                !expectedStatus.equalsIgnoreCase(excelStatus.trim())) {

	            throw new SemesterResultValidationException(
	                    "Incorrect Status. Expected: " + expectedStatus
	                    + ", Excel contains: " + excelStatus);
	        }
	    }

	    public void validateGrade(
	            BigDecimal total,
	            String status,
	            String excelGrade) {

	        String expectedGrade;

	        if (!"P".equalsIgnoreCase(status.trim())) {
	            expectedGrade = "F";
	        } else if (total.compareTo(new BigDecimal("90")) >= 0) {
	            expectedGrade = "A++";
	        } else if (total.compareTo(new BigDecimal("80")) >= 0) {
	            expectedGrade = "A+";
	        } else if (total.compareTo(new BigDecimal("70")) >= 0) {
	            expectedGrade = "A";
	        } else if (total.compareTo(new BigDecimal("60")) >= 0) {
	            expectedGrade = "B+";
	        } else if (total.compareTo(new BigDecimal("50")) >= 0) {
	            expectedGrade = "B";
	        } else if (total.compareTo(new BigDecimal("40")) >= 0) {
	            expectedGrade = "C+";
	        } else if (total.compareTo(new BigDecimal("30")) >= 0) {
	            expectedGrade = "C";
	        } else {
	            expectedGrade = "F";
	        }

	        if (excelGrade == null ||
	                !expectedGrade.equalsIgnoreCase(excelGrade.trim())) {

	            throw new SemesterResultValidationException(
	                    "Incorrect Grade. Expected: " + expectedGrade
	                    + ", Excel contains: " + excelGrade);
	        }
	    }

	    public void validateSgpa(BigDecimal sgpa) {

	        if (sgpa == null) {
	            throw new SemesterResultValidationException(
	                    "SGPA is required when all subjects are passed.");
	        }

	        if (sgpa.compareTo(BigDecimal.ZERO) < 0 ||
	                sgpa.compareTo(new BigDecimal("10")) > 0) {

	            throw new SemesterResultValidationException(
	                    "SGPA must be between 0 and 10.");
	        }
	    }

	    private void validateRange(
	            BigDecimal value,
	            BigDecimal minimum,
	            BigDecimal maximum,
	            String field) {

	        if (value.compareTo(minimum) < 0 ||
	                value.compareTo(maximum) > 0) {

	            throw new SemesterResultValidationException(
	                    field + " marks must be between "
	                    + minimum + " and " + maximum
	                    + ". Received: " + value);
	        }
	    }
}
