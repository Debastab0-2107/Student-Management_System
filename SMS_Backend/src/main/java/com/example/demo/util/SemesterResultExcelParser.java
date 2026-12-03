
package com.example.demo.util;

import java.io.IOException;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.DataFormatter;
import org.apache.poi.ss.usermodel.FormulaEvaluator;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.ss.usermodel.WorkbookFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import com.example.demo.dto.request.SemesterResultExcelRow;
import com.example.demo.exception.SemesterResultValidationException;

@Component
public class SemesterResultExcelParser {

    private static final String[] REQUIRED_HEADERS = {
        "studentid",
        "name",
        "batch",
        "semester",
        "subjectid",
        "theory",
        "practical",
        "ca",
        "total",
        "grade",
        "status",
        "sgpa"
    };

    /*
     * Stores the selected worksheet and its header row.
     */
    private static class SheetInfo {

        private final Sheet sheet;
        private final int headerRowNumber;
        private final Map<String, Integer> columns;

        private SheetInfo(
                Sheet sheet,
                int headerRowNumber,
                Map<String, Integer> columns) {

            this.sheet = sheet;
            this.headerRowNumber = headerRowNumber;
            this.columns = columns;
        }
    }

    public List<SemesterResultExcelRow> parse(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new SemesterResultValidationException(
                    "Please upload a non-empty Excel file.");
        }

        String filename = file.getOriginalFilename();

        if (filename == null ||
                !(filename.toLowerCase(Locale.ROOT).endsWith(".xlsx")
                || filename.toLowerCase(Locale.ROOT).endsWith(".xls"))) {

            throw new SemesterResultValidationException(
                    "Only .xlsx or .xls Excel files are supported.");
        }

        try (Workbook workbook =
                     WorkbookFactory.create(file.getInputStream())) {

            if (workbook.getNumberOfSheets() == 0) {
                throw new SemesterResultValidationException(
                        "Excel file does not contain any worksheet.");
            }

            /*
             * FormulaEvaluator is necessary because Excel cells
             * may contain formulas such as =SUM(F2:H2).
             */
            DataFormatter formatter = new DataFormatter();

            FormulaEvaluator evaluator =
                    workbook.getCreationHelper()
                            .createFormulaEvaluator();

            /*
             * Select the first worksheet containing all required
             * headers. Other sheets such as Instructions are ignored.
             */
            SheetInfo sheetInfo =
                    findValidSheet(workbook, formatter, evaluator);

            Sheet sheet = sheetInfo.sheet;

            int headerRowNumber = sheetInfo.headerRowNumber;

            Map<String, Integer> columns = sheetInfo.columns;

            List<SemesterResultExcelRow> resultRows =
                    new ArrayList<>();

            String previousStudentId = null;
            String previousName = null;
            String previousBatch = null;
            String previousSemester = null;
            String previousSgpa = null;

            for (int rowIndex = headerRowNumber + 1;
                    rowIndex <= sheet.getLastRowNum();
                    rowIndex++) {

                Row row = sheet.getRow(rowIndex);

                if (row == null ||
                        isEmptyRow(row, formatter, evaluator)) {
                    continue;
                }

                /*
                 * Read original Excel values before forward-filling.
                 */
                String studentId = getCell(
                        row, columns, "studentid",
                        formatter, evaluator, rowIndex);

                String name = getCell(
                        row, columns, "name",
                        formatter, evaluator, rowIndex);

                String batch = getCell(
                        row, columns, "batch",
                        formatter, evaluator, rowIndex);

                String semester = getCell(
                        row, columns, "semester",
                        formatter, evaluator, rowIndex);

                String sgpa = getCell(
                        row, columns, "sgpa",
                        formatter, evaluator, rowIndex);

                /*
                 * A new student or semester begins.
                 * Do not carry the previous student's SGPA forward.
                 */
                boolean newGroup =
                        !studentId.isBlank()
                        && (previousStudentId == null
                        || !studentId.equalsIgnoreCase(previousStudentId)
                        || (!batch.isBlank()
                        && !batch.equalsIgnoreCase(previousBatch))
                        || (!semester.isBlank()
                        && !normalizeSemester(semester)
                                .equals(normalizeSemester(previousSemester))));

                if (newGroup) {
                    previousSgpa = null;
                }

                /*
                 * Forward-fill common fields.
                 * This supports vertically merged Excel cells.
                 */
                if (studentId.isBlank()) {
                    studentId = previousStudentId;
                }

                if (name.isBlank()) {
                    name = previousName;
                }

                if (batch.isBlank()) {
                    batch = previousBatch;
                }

                if (semester.isBlank()) {
                    semester = previousSemester;
                }

                /*
                 * SGPA can be merged vertically.
                 * A blank SGPA for a new student remains null.
                 */
                if (sgpa.isBlank()) {
                    sgpa = previousSgpa;
                }

                if (isBlank(studentId)
                        || isBlank(name)
                        || isBlank(batch)
                        || isBlank(semester)) {

                    throw new SemesterResultValidationException(
                            "Missing student details at Excel row "
                                    + (rowIndex + 1)
                                    + " in worksheet: "
                                    + sheet.getSheetName());
                }

                SemesterResultExcelRow result =
                        new SemesterResultExcelRow();

                result.setStudentId(studentId.trim());
                result.setName(name.trim());
                result.setBatch(batch.trim());
                result.setSemester(semester.trim());

                result.setSubjectId(
                        getRequiredCell(
                                row, columns, "subjectid",
                                formatter, evaluator, rowIndex));

                result.setTheoryMarks(
                        getDecimal(
                                row, columns, "theory",
                                formatter, evaluator, rowIndex));

                result.setPracticalMarks(
                        getDecimal(
                                row, columns, "practical",
                                formatter, evaluator, rowIndex));

                result.setCaMarks(
                        getDecimal(
                                row, columns, "ca",
                                formatter, evaluator, rowIndex));

                result.setTotalMarks(
                        getDecimal(
                                row, columns, "total",
                                formatter, evaluator, rowIndex));

                result.setGrade(
                        getRequiredCell(
                                row, columns, "grade",
                                formatter, evaluator, rowIndex));

                result.setStatus(
                        getRequiredCell(
                                row, columns, "status",
                                formatter, evaluator, rowIndex));

                result.setSgpa(
                        sgpa == null || sgpa.isBlank()
                                ? null
                                : parseDecimal(
                                        sgpa, "SGPA", rowIndex));

                resultRows.add(result);

                /*
                 * Remember values for the next merged row.
                 */
                previousStudentId = studentId.trim();
                previousName = name.trim();
                previousBatch = batch.trim();
                previousSemester = semester.trim();
                previousSgpa = sgpa;
            }

            if (resultRows.isEmpty()) {
                throw new SemesterResultValidationException(
                        "No result records found in worksheet: "
                                + sheet.getSheetName());
            }

            return resultRows;

        } catch (IOException exception) {

            throw new SemesterResultValidationException(
                    "Unable to read the uploaded Excel file.",
                    exception);

        } catch (SemesterResultValidationException exception) {

            throw exception;

        } catch (RuntimeException exception) {

            throw new SemesterResultValidationException(
                    "Invalid Excel workbook: "
                            + exception.getMessage(),
                    exception);
        }
    }

    /*
     * Finds the first worksheet containing every required header.
     * Does not combine records from different worksheets.
     */
    private SheetInfo findValidSheet(
            Workbook workbook,
            DataFormatter formatter,
            FormulaEvaluator evaluator) {

        for (int sheetIndex = 0;
                sheetIndex < workbook.getNumberOfSheets();
                sheetIndex++) {

            Sheet sheet = workbook.getSheetAt(sheetIndex);

            for (int rowIndex = 0;
                    rowIndex <= Math.min(sheet.getLastRowNum(), 20);
                    rowIndex++) {

                Row row = sheet.getRow(rowIndex);

                if (row == null) {
                    continue;
                }

                Map<String, Integer> headers =
                        readHeaders(row, formatter, evaluator);

                boolean allHeadersPresent = true;

                for (String required : REQUIRED_HEADERS) {
                    if (!headers.containsKey(required)) {
                        allHeadersPresent = false;
                        break;
                    }
                }

                if (allHeadersPresent) {
                    return new SheetInfo(
                            sheet, rowIndex, headers);
                }
            }
        }

        throw new SemesterResultValidationException(
                "No worksheet contains all required columns. "
                + "Required headers: Student ID, Name, Batch, "
                + "Semester, Subject ID, Theory, Practical, "
                + "CA, Total, Grade, Status and SGPA.");
    }

    /*
     * Reads headers and supports variations such as:
     * Theory (50), Practical (30), CA (20), Total (100).
     *
     * Extra columns such as Subject Name are ignored.
     */
    private Map<String, Integer> readHeaders(
            Row row,
            DataFormatter formatter,
            FormulaEvaluator evaluator) {

        Map<String, Integer> headers = new HashMap<>();

        for (Cell cell : row) {

            String rawHeader = formatter.formatCellValue(cell);

            String header = normalizeHeader(rawHeader);

            if (header.isBlank()) {
                continue;
            }

            if (headers.containsKey(header)) {
                throw new SemesterResultValidationException(
                        "Duplicate Excel column: " + rawHeader);
            }

            headers.put(header, cell.getColumnIndex());
        }

        return headers;
    }

    /*
     * Convert different header spellings to standard names.
     */
    private String normalizeHeader(String value) {

        if (value == null) {
            return "";
        }

        String normalized =
                value.toLowerCase(Locale.ROOT)
                        .replaceAll("[^a-z0-9]", "");

        if (normalized.equals("studentid")) {
            return "studentid";
        }

        if (normalized.equals("subjectid")) {
            return "subjectid";
        }

        if (normalized.equals("name")
                || normalized.equals("studentname")) {
            return "name";
        }

        if (normalized.equals("batch")
                || normalized.equals("session")) {
            return "batch";
        }

        if (normalized.equals("semester")
                || normalized.equals("sem")) {
            return "semester";
        }

        if (normalized.startsWith("theory")) {
            return "theory";
        }

        if (normalized.startsWith("practical")) {
            return "practical";
        }

        if (normalized.equals("ca")
                || normalized.startsWith("camarks")) {
            return "ca";
        }

        if (normalized.startsWith("total")) {
            return "total";
        }

        if (normalized.equals("grade")) {
            return "grade";
        }

        if (normalized.equals("status")) {
            return "status";
        }

        if (normalized.equals("sgpa")) {
            return "sgpa";
        }

        return normalized;
    }

    /*
     * Read a cell and evaluate formulas before returning text.
     */
    private String getCell(
            Row row,
            Map<String, Integer> columns,
            String header,
            DataFormatter formatter,
            FormulaEvaluator evaluator,
            int rowIndex) {

        Integer columnIndex = columns.get(header);

        if (columnIndex == null) {
            return "";
        }

        Cell cell = row.getCell(columnIndex);

        if (cell == null) {
            return "";
        }

        try {

            return formatter
                    .formatCellValue(cell, evaluator)
                    .trim();

        } catch (RuntimeException exception) {

            throw new SemesterResultValidationException(
                    "Unable to evaluate Excel cell for "
                            + header
                            + " at Excel row "
                            + (rowIndex + 1)
                            + ". Check the formula in this cell.",
                    exception);
        }
    }

    private String getRequiredCell(
            Row row,
            Map<String, Integer> columns,
            String header,
            DataFormatter formatter,
            FormulaEvaluator evaluator,
            int rowIndex) {

        String value = getCell(
                row, columns, header,
                formatter, evaluator, rowIndex);

        if (value.isBlank()) {
            throw new SemesterResultValidationException(
                    "Missing " + header
                            + " at Excel row "
                            + (rowIndex + 1));
        }

        return value.trim();
    }

    private BigDecimal getDecimal(
            Row row,
            Map<String, Integer> columns,
            String header,
            DataFormatter formatter,
            FormulaEvaluator evaluator,
            int rowIndex) {

        String value = getRequiredCell(
                row, columns, header,
                formatter, evaluator, rowIndex);

        return parseDecimal(value, header, rowIndex);
    }

    /*
     * Convert the evaluated Excel value to BigDecimal.
     */
    private BigDecimal parseDecimal(
            String value,
            String field,
            int rowIndex) {

        try {

            return new BigDecimal(
                    value.trim().replace(",", ""));

        } catch (NumberFormatException exception) {

            throw new SemesterResultValidationException(
                    "Invalid numeric value for "
                            + field
                            + " at Excel row "
                            + (rowIndex + 1)
                            + ": "
                            + value,
                    exception);
        }
    }

    /*
     * Check whether a row is actually empty.
     * Formula cells are evaluated before checking.
     */
    private boolean isEmptyRow(
            Row row,
            DataFormatter formatter,
            FormulaEvaluator evaluator) {

        for (Cell cell : row) {

            if (cell == null) {
                continue;
            }

            String value;

            try {

                value = formatter
                        .formatCellValue(cell, evaluator)
                        .trim();

            } catch (RuntimeException exception) {

                throw new SemesterResultValidationException(
                        "Unable to evaluate formula at Excel row "
                                + (row.getRowNum() + 1),
                        exception);
            }

            if (!value.isBlank()) {
                return false;
            }
        }

        return true;
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    /*
     * Handles values such as:
     * SEM1, Semester 1, SEMESTER1.
     */
    private String normalizeSemester(String semester) {

        if (semester == null) {
            return "";
        }

        return semester.toUpperCase(Locale.ROOT)
                .replace("SEMESTER", "")
                .replace("SEM", "")
                .replaceAll("\\s+", "")
                .trim();
    }
}
