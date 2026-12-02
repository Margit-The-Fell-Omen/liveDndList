package dev.ushki.livedndlist.service.vtm.admin;

import dev.ushki.livedndlist.dto.vtm.admin.VtmQueryResult;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.Font;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.ss.util.CellRangeAddress;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

/**
 * Small XLSX writer used by the temporary VTM database utility. It deliberately keeps the
 * worksheet generic: the same method handles table exports and saved-query result exports.
 */
@Service
public class VtmAdminExportService {

  public byte[] exportTable(VtmAdminDatabaseService.TableExportData data) {
    List<List<Object>> rows = new ArrayList<>();
    for (Map<String, Object> row : data.rows()) {
      List<Object> values = new ArrayList<>(data.columns().size());
      for (String column : data.columns()) {
        values.add(row.get(column));
      }
      rows.add(values);
    }
    return export(data.table(), data.columns(), rows);
  }

  public byte[] exportQuery(VtmQueryResult result) {
    return export("query-result", result.columns(), result.rows());
  }

  public byte[] export(String sheetName, List<String> columns, List<List<Object>> rows) {
    try (Workbook workbook = new XSSFWorkbook();
         ByteArrayOutputStream output = new ByteArrayOutputStream()) {
      Sheet sheet = workbook.createSheet(safeSheetName(sheetName));
      CellStyle headerStyle = workbook.createCellStyle();
      Font headerFont = workbook.createFont();
      headerFont.setBold(true);
      headerStyle.setFont(headerFont);

      Row header = sheet.createRow(0);
      for (int i = 0; i < columns.size(); i++) {
        Cell cell = header.createCell(i);
        cell.setCellValue(columns.get(i));
        cell.setCellStyle(headerStyle);
      }

      int[] widths = new int[columns.size()];
      for (int i = 0; i < columns.size(); i++) {
        widths[i] = Math.min(50, Math.max(12, columns.get(i).length() + 2));
      }

      for (int rowIndex = 0; rowIndex < rows.size(); rowIndex++) {
        Row row = sheet.createRow(rowIndex + 1);
        List<Object> values = rows.get(rowIndex);
        for (int columnIndex = 0; columnIndex < columns.size(); columnIndex++) {
          Object value = columnIndex < values.size() ? values.get(columnIndex) : null;
          if (value == null) {
            continue;
          }
          Cell cell = row.createCell(columnIndex);
          if (value instanceof Number number) {
            cell.setCellValue(number.doubleValue());
          } else if (value instanceof Boolean bool) {
            cell.setCellValue(bool);
          } else {
            cell.setCellValue(value.toString());
          }
          widths[columnIndex] = Math.min(50,
              Math.max(widths[columnIndex], value.toString().length() + 2));
        }
      }

      for (int i = 0; i < columns.size(); i++) {
        sheet.setColumnWidth(i, widths[i] * 256);
      }
      if (!columns.isEmpty()) {
        sheet.createFreezePane(0, 1);
        sheet.setAutoFilter(new CellRangeAddress(
            0, Math.max(0, rows.size()), 0, columns.size() - 1));
      }

      workbook.write(output);
      return output.toByteArray();
    } catch (IOException e) {
      throw new IllegalStateException("Could not create the Excel file", e);
    }
  }

  private String safeSheetName(String raw) {
    String name = raw == null || raw.isBlank() ? "data" : raw.trim();
    name = name.replaceAll("[\\\\/*?:\\[\\]]", "_");
    return name.length() > 31 ? name.substring(0, 31) : name;
  }
}
