/**
 * Google Apps Script - "Ejecucion Zona Franca" Dashboard Backend
 * Expert: Google Apps Script, HTML/CSS/JS, Modern Dashboard Design
 */

function doGet(e) {
  var template = HtmlService.createTemplateFromFile('Index');
  return template.evaluate()
    .setTitle('Portal Ejecución Zona Franca - INFOTEP')
    .setSandboxMode(HtmlService.SandboxMode.IFRAME)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * Helper function to find and open the Spreadsheet.
 * It searches Google Drive for a spreadsheet named "Ejecucion Zona Franca".
 * Fallback to active spreadsheet or returns null if not found.
 */
function getSpreadsheet() {
  try {
    // 1. Try to get the active spreadsheet first
    var activeSs = SpreadsheetApp.getActiveSpreadsheet();
    if (activeSs) {
      return activeSs;
    }
  } catch (err) {
    // ignore active spreadsheet if not bound
  }

  try {
    // 2. Search for the file in Drive
    var files = DriveApp.getFilesByName("Ejecucion Zona Franca");
    while (files.hasNext()) {
      var file = files.next();
      if (file.getMimeType() === MimeType.GOOGLE_SHEETS) {
        return SpreadsheetApp.open(file);
      }
    }
  } catch (err) {
    Logger.log("Error finding spreadsheet by name: " + err.toString());
  }

  return null;
}

/**
 * Validates the Login against the "Datos" sheet RNC column.
 * Username and password both validate the RNC of the company.
 * @param {string} rnc The RNC to validate.
 * @return {object} Result with status and company name.
 */
function validateLogin(rnc) {
  if (!rnc) {
    return { success: false, message: "El RNC no puede estar vacío." };
  }

  rnc = rnc.trim();
  var ss = getSpreadsheet();
  if (!ss) {
    return {
      success: false,
      message: "No se pudo encontrar el archivo 'Ejecucion Zona Franca' en Google Drive. Por favor, asegúrese de que el archivo exista."
    };
  }

  var sheet = ss.getSheetByName("Datos");
  if (!sheet) {
    return { success: false, message: "La hoja 'Datos' no existe en el archivo." };
  }

  var data = sheet.getDataRange().getValues();
  if (data.length <= 1) {
    return { success: false, message: "La hoja 'Datos' está vacía." };
  }

  var headers = data[0].map(function(h) { return h.toString().toUpperCase().trim(); });
  var rncIndex = headers.indexOf("RNC");
  var empresaIndex = headers.indexOf("EMPRESA");

  if (rncIndex === -1) {
    return { success: false, message: "No se encontró la columna 'RNC' en la hoja Datos." };
  }
  if (empresaIndex === -1) {
    empresaIndex = rncIndex; // Fallback
  }

  // Search for the RNC
  for (var i = 1; i < data.length; i++) {
    var rowRnc = data[i][rncIndex] ? data[i][rncIndex].toString().trim() : "";
    if (rowRnc === rnc) {
      var empresaName = data[i][empresaIndex] ? data[i][empresaIndex].toString().trim() : "Empresa Desconocida";
      return {
        success: true,
        empresa: empresaName,
        rnc: rnc
      };
    }
  }

  return { success: false, message: "El RNC ingresado no corresponde a ninguna empresa registrada." };
}

/**
 * Gets all records for a specific RNC from the "Datos" sheet.
 * Handles dates formatting carefully.
 * @param {string} rnc The company RNC.
 * @return {array} Array of row objects.
 */
function getCompanyData(rnc) {
  if (!rnc) return [];
  rnc = rnc.trim();

  var ss = getSpreadsheet();
  if (!ss) return [];

  var sheet = ss.getSheetByName("Datos");
  if (!sheet) return [];

  var data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];

  var headers = data[0].map(function(h) { return h.toString().toUpperCase().trim(); });
  var rncIndex = headers.indexOf("RNC");
  if (rncIndex === -1) return [];

  var filteredRows = [];

  for (var i = 1; i < data.length; i++) {
    var rowRnc = data[i][rncIndex] ? data[i][rncIndex].toString().trim() : "";
    if (rowRnc === rnc) {
      var rowObj = {};
      for (var j = 0; j < headers.length; j++) {
        var key = headers[j];
        var val = data[i][j];

        // Handle date formats
        if (val instanceof Date) {
          // Format as YYYY-MM-DD
          rowObj[key] = formatDate(val);
        } else {
          rowObj[key] = val;
        }
      }
      filteredRows.push(rowObj);
    }
  }

  return filteredRows;
}

/**
 * Search the "Egresados" sheet for students matching a specific CODIGO.
 * @param {string} codigo The course code.
 * @return {array} Array of student objects.
 */
function getEgresadosByCodigo(codigo) {
  if (!codigo) return [];
  codigo = codigo.trim().toUpperCase();

  var ss = getSpreadsheet();
  if (!ss) return [];

  var sheet = ss.getSheetByName("Egresados");
  if (!sheet) return [];

  var data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];

  var headers = data[0].map(function(h) { return h.toString().toUpperCase().trim(); });

  var codigoIndex = headers.indexOf("CODIGO");
  var idEgresadoIndex = headers.indexOf("ID_EGRESADO");
  var nombreIndex = headers.indexOf("NOMBRE COMPLETO");
  var calificacionIndex = headers.indexOf("CALIFICACIÓN");

  // Try to match variations if index is -1
  if (codigoIndex === -1) codigoIndex = 0;
  if (idEgresadoIndex === -1) {
    // Find index containing EGRESADO
    for (var k = 0; k < headers.length; k++) {
      if (headers[k].indexOf("EGRESADO") !== -1) { idEgresadoIndex = k; break; }
    }
  }
  if (nombreIndex === -1) {
    for (var k = 0; k < headers.length; k++) {
      if (headers[k].indexOf("NOMBRE") !== -1) { nombreIndex = k; break; }
    }
  }
  if (calificacionIndex === -1) {
    for (var k = 0; k < headers.length; k++) {
      if (headers[k].indexOf("CALIFIC") !== -1 || headers[k].indexOf("NOTA") !== -1) { calificacionIndex = k; break; }
    }
  }

  var results = [];
  for (var i = 1; i < data.length; i++) {
    var rowCodigo = data[i][codigoIndex] ? data[i][codigoIndex].toString().trim().toUpperCase() : "";
    if (rowCodigo === codigo) {
      results.push({
        ID_Egresado: data[i][idEgresadoIndex] ? data[i][idEgresadoIndex].toString() : "",
        NombreCompleto: data[i][nombreIndex] ? data[i][nombreIndex].toString() : "",
        Calificacion: data[i][calificacionIndex] ? data[i][calificacionIndex].toString() : ""
      });
    }
  }

  return results;
}

/**
 * Helper to format date in YYYY-MM-DD.
 */
function formatDate(date) {
  var d = new Date(date),
      month = '' + (d.getMonth() + 1),
      day = '' + d.getDate(),
      year = d.getFullYear();

  if (month.length < 2) month = '0' + month;
  if (day.length < 2) day = '0' + day;

  return [year, month, day].join('-');
}
