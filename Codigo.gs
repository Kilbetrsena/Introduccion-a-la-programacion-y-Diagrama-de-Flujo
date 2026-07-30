/**
 * Google Apps Script Backend - "Ejecucion Zona Franca" Dashboard
 * Experto en Google Apps Script, HTML/CSS/JS y Diseño Moderno.
 */

// Nombre del archivo de la hoja de cálculo en Drive
const SPREADSHEET_NAME = "Ejecucion Zona Franca";

/**
 * Abre la hoja de cálculo por nombre o retorna la activa si está vinculada.
 */
function getSpreadsheet() {
  try {
    // Intenta obtener la hoja activa primero (si el script está contenedorizado)
    return SpreadsheetApp.getActiveSpreadsheet();
  } catch (e) {
    // Si no está contenedorizado, busca por nombre en Drive
    const files = DriveApp.getFilesByName(SPREADSHEET_NAME);
    if (files.hasNext()) {
      const file = files.next();
      return SpreadsheetApp.open(file);
    }
    throw new Error("No se encontró el archivo de Google Sheets llamado '" + SPREADSHEET_NAME + "' en su Google Drive. Por favor, asegúrese de que el nombre sea exacto.");
  }
}

/**
 * Retorna el servicio HTML para servir la SPA.
 */
function doGet(e) {
  const template = HtmlService.createTemplateFromFile("Index");
  return template.evaluate()
    .setTitle("INFOTEP - Dashboard Ejecución Zona Franca")
    .addMetaTag("viewport", "width=device-width, initial-scale=1, shrink-to-fit=no")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * Función auxiliar para incluir archivos HTML dentro de Index.html (CSS y JS separados)
 */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/**
 * Helper para convertir filas de una hoja con encabezados a un array de objetos.
 */
function getSheetDataAsObjects(sheetName) {
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    throw new Error("La hoja '" + sheetName + "' no existe en el archivo.");
  }

  const values = sheet.getDataRange().getValues();
  if (values.length <= 1) return [];

  const headers = values[0].map(h => String(h).trim().toUpperCase());
  const data = [];

  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    const obj = {};
    headers.forEach((header, index) => {
      let val = row[index];
      // Convertir fechas a strings formateados ISO para evitar problemas de serialización JSON en GAS
      if (val instanceof Date) {
        obj[header] = val.toISOString().split('T')[0]; // Formato YYYY-MM-DD
      } else {
        obj[header] = val;
      }
    });
    data.push(obj);
  }
  return data;
}

/**
 * 1. LOGIN
 * Valida si el RNC proporcionado existe en la hoja "Datos".
 * Si existe, retorna el nombre de la empresa asociada para personalizar el Dashboard.
 *
 * @param {string} rnc - El RNC ingresado por el usuario.
 * @return {object} Resultado del login { success: boolean, empresa: string, error: string }
 */
function loginUser(rnc) {
  if (!rnc) {
    return { success: false, error: "El RNC es requerido." };
  }

  const cleanRnc = String(rnc).trim();

  try {
    const datos = getSheetDataAsObjects("Datos");
    // Buscamos si existe alguna fila donde el RNC coincida
    const matchingRow = datos.find(row => String(row["RNC"]).trim() === cleanRnc);

    if (matchingRow) {
      return {
        success: true,
        empresa: matchingRow["EMPRESA"] || "Empresa Registrada",
        rnc: cleanRnc
      };
    } else {
      return {
        success: false,
        error: "El RNC ingresado no se encuentra registrado en nuestra base de datos."
      };
    }
  } catch (e) {
    return {
      success: false,
      error: "Error al validar el RNC: " + e.message
    };
  }
}

/**
 * 2. CONSULTAS DE DATOS DE LA EMPRESA
 * Retorna todos los registros de la hoja "Datos" y los códigos de egresados que corresponden al RNC de la empresa.
 *
 * @param {string} rnc - El RNC de la empresa logueada.
 * @return {object} Objeto con datos de la empresa y estadísticas preprocesadas de forma segura.
 */
function getCompanyData(rnc) {
  if (!rnc) {
    throw new Error("RNC es requerido para consultar la información.");
  }

  const cleanRnc = String(rnc).trim();

  try {
    const todosLosDatos = getSheetDataAsObjects("Datos");
    // Filtrar únicamente los datos que correspondan a la empresa del RNC
    const datosEmpresa = todosLosDatos.filter(row => String(row["RNC"]).trim() === cleanRnc);

    return {
      success: true,
      data: datosEmpresa
    };
  } catch (e) {
    return {
      success: false,
      error: "Error al recuperar los datos de la empresa: " + e.message
    };
  }
}

/**
 * 3. EGRESADOS - BÚSQUEDA POR CÓDIGO
 * Retorna los egresados correspondientes a un CODIGO específico,
 * validando que dicho CODIGO pertenezca a la empresa que está consultando (por seguridad).
 *
 * @param {string} codigo - El código de la acción formativa.
 * @param {string} rnc - El RNC de la empresa logueada para validación de pertenencia.
 * @return {object} Listado de egresados de dicho código { success: boolean, data: array }
 */
function getEgresadosByCodigo(codigo, rnc) {
  if (!codigo || !rnc) {
    return { success: false, error: "Código y RNC son requeridos." };
  }

  const cleanCodigo = String(codigo).trim();
  const cleanRnc = String(rnc).trim();

  try {
    // 1. Validar que el código pertenezca al RNC de la empresa logueada
    const datos = getSheetDataAsObjects("Datos");
    const codigoPerteneceAEmpresa = datos.some(row =>
      String(row["CODIGO"]).trim() === cleanCodigo &&
      String(row["RNC"]).trim() === cleanRnc
    );

    if (!codigoPerteneceAEmpresa) {
      return {
        success: false,
        error: "El código consultado no pertenece a las acciones formativas registradas para su RNC."
      };
    }

    // 2. Buscar egresados con ese código
    const todosLosEgresados = getSheetDataAsObjects("Egresados");
    const egresadosFiltrados = todosLosEgresados.filter(row =>
      String(row["CODIGO"]).trim() === cleanCodigo
    ).map(row => ({
      ID_Egresado: row["ID_EGRESADO"] || row["ID_EGRESADO "], // Manejar posibles espacios en blanco en la cabecera
      NombreCompleto: row["NOMBRE COMPLETO"] || row["NOMBRECOMPLETO"],
      Calificacion: row["CALIFICACIÓN"] || row["CALIFICACION"]
    }));

    return {
      success: true,
      data: egresadosFiltrados
    };
  } catch (e) {
    return {
      success: false,
      error: "Error al buscar egresados: " + e.message
    };
  }
}
