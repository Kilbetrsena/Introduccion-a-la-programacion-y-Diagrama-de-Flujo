# INFOTEP - Dashboard Moderno de Gestión de Zona Franca
## Plataforma de Ejecución, Planificación y Egresados

Este proyecto provee una aplicación web interna para el **Instituto Nacional de Formación Técnico Profesional (INFOTEP)**, diseñada como una Single Page Application (SPA) compatible con computadoras de escritorio y dispositivos móviles. La plataforma permite a las empresas asociadas monitorear de forma ágil y segura su ejecución, planificación general de cursos, estadísticas detalladas, egresados matriculados y exportación directa de datos estructurados.

---

## 🚀 Características de la Plataforma

1. **Pantalla de Inicio de Sesión Corporativa**:
   - Visualización estéticamente limpia con el logotipo oficial de INFOTEP.
   - Seguridad integrada mediante validación de RNC de la empresa tanto en el campo de usuario como de contraseña (coincidencia de credenciales).

2. **Panel de Control con Menú Lateral Estilo POS**:
   - Transiciones elegantes y adaptabilidad responsiva con soporte táctil en dispositivos móviles.
   - Colores institucionales de INFOTEP (Azul Resolución `#002F87` y Blanco) combinados con acentos frescos (Celeste, Turquesa, Esmeralda, Violeta, Ámbar).

3. **Dashboard Ejecutivo**:
   - Monitoreo en tiempo real de **8 métricas clave**:
     1. *Total de Acciones Coordinadas* de la empresa.
     2. *Total de Acciones Formativas en Estado "Cerrado"*.
     3. *Total de Acciones Formativas en Estado "Iniciado"*.
     4. *Porcentaje de Seguimiento* (Acciones Cerradas vs Todas Codificadas).
     5. *Total de Alumnos Egresados*.
     6. *Total de Horas Ejecutadas*.
     7. *Porcentaje Global de Ejecución* (Duración Planificada vs Horas Ejecutadas).
     8. *Porcentaje de Ejecución por Trimestre* (Calculado a partir de la primera fecha de inicio registrada para la empresa).
   - **Desglose Trimestral Interactivo**: Al hacer clic en la tarjeta trimestral se abre un panel detallado que segmenta las acciones correspondientes a dicho período en una tabla interactiva.
   - **Analítica Gráfica**: Gráfico de pastel para estados, gráfico de barras para el volumen mensual de acciones formativas, y línea de tendencia mensual de horas ejecutadas utilizando **Chart.js** con animaciones fluidas.

4. **Sección de Planificación General**:
   - KPI dinámicos de sumatorias de acciones cerradas, total de egresados y horas ejecutadas.
   - Buscador por rango de meses (Mes Desde/Hasta) que recalculan los KPI e historial de cursos en tiempo real.

5. **Estadísticas Generales**:
   - Filtro múltiple simultáneo por código, estado del curso ("Cerrado" o "Iniciado") y rango de fechas.
   - Modal estético para visualizar a detalle todas las variables de un curso en particular con solo dar un clic.

6. **Módulo de Egresados**:
   - Buscador rápido y funcional por código de curso que verifica de forma segura que el código pertenezca a la empresa que realiza la consulta, arrojando en segundos una tabla detallada con: ID Egresado, Nombre Completo, Calificación y un indicador dinámico de aprobación de la materia.

7. **Descarga Segura de Datos**:
   - Exportador nativo de datos filtrados de la empresa listo para Microsoft Excel.
   - Incluye codificación BOM UTF-8 para garantizar que todos los acentos y eñes se muestren correctamente al abrir el archivo.

---

## 📁 Estructura del Proyecto en Google Apps Script

Cree los siguientes archivos en su entorno de **Google Apps Script**:

*   `Codigo.gs`: Lógica de backend que se comunica con Google Sheets en Drive, realiza la extracción selectiva de datos según el RNC logueado, y garantiza la protección de datos por empresa.
*   `Index.html`: Interfaz de usuario (HTML5) estructurada con Tailwind CSS, FontAwesome y contenedores de secciones dinámicas.
*   `Styles.html`: Estilos CSS personalizados con animaciones sofisticadas, efectos hover y optimización para pantallas táctiles.
*   `JavaScript.html`: Lógica frontend de la SPA que gestiona la in-memory state, cálculos de porcentajes, renderización de gráficos (Chart.js), navegación sin recargas y la generación del archivo Excel.

---

## 📊 Estructura de Datos Requerida en Google Sheets

Para que la aplicación funcione correctamente, cree una hoja de cálculo en su Google Drive llamada **"Ejecucion Zona Franca"** que contenga exactamente las siguientes hojas y cabeceras:

### Hoja 1: `Datos`
La hoja debe contener la información histórica de la planificación y ejecución. Las columnas obligatorias (en la primera fila) son:
`CODIGO`, `ID_PLANIFICACION`, `ACCION FORMATIVA`, `FECHA INICIO`, `FECHA TERMINO`, `TOTAL PARTICIPANTES`, `TOTAL EGRESADOS`, `DURACION`, `HORAS EJECUTADAS`, `DEPARTAMENTO`, `ASESOR`, `RNC`, `EMPRESA`, `LOCAL IMPARTE`, `ESTADO`, `FECHA ASESOR ENVIA`, `FECHA REGISTRO RECIBE`, `COMENTARIO`, `MODALIDAD`, `SALIDA`.

*Nota: Asegúrese de que los campos numéricos de horas y participantes no contengan textos o caracteres especiales y que las fechas tengan formato de fecha estándar.*

### Hoja 2: `Egresados`
La hoja debe contener la calificación y relación de egresados. Las columnas obligatorias en la primera fila son:
`CODIGO`, `ID_EGRESADO`, `NOMBRE COMPLETO`, `CALIFICACIÓN`.

---

## 🎨 Recomendaciones de Diseño Visual y Experiencia de Usuario

1. **Consistencia de Marca**:
   - Use el color institucional principal **#002F87** para barras de menú, cabeceras y botones de acción principal. Genera seriedad y autoridad corporativa.
   - Use el color secundario **#00D1FF** para acentuar elementos clave (bordes activos, KPI destacados).
   - Fondo general claro (`#F8FAFC`) con tipografía oscura (`#1E293B`) para asegurar una lectura descansada y una estética moderna similar a los SaaS internacionales.

2. **Visualización de Gráficos (Chart.js)**:
   - Mantenga leyendas simples y use paletas de colores contrastantes pero refinados (Verde Esmeralda para "Cerrado", Ámbar para "Iniciado" e Índigo para horas).
   - Use la propiedad `tension: 0.4` en gráficos de línea para suavizar las curvas y dar un aspecto moderno.

3. **Optimización Móvil**:
   - Los botones de la barra de navegación lateral deben tener un tamaño de al menos `44px x 44px` para facilitar la navegación táctil.
   - Las tablas de datos cuentan con contenedores de desbordamiento horizontal (`overflow-x-auto`) para evitar que se desconfigure la pantalla en celulares.

---

## 🛠️ Instrucciones de Instalación en Google Drive

1. Abra su Google Sheets **"Ejecucion Zona Franca"**.
2. En el menú superior, vaya a **Extensiones** > **Apps Script**.
3. Copie el contenido de los archivos suministrados (`Codigo.gs`, `Index.html`, `Styles.html`, `JavaScript.html`) en los archivos correspondientes del editor de script.
4. En el panel izquierdo del editor de script, presione el botón **+** junto a "Archivos" para crear los archivos HTML requeridos con los nombres exactos (`Index`, `Styles`, `JavaScript`).
5. Haga clic en el botón de **Guardar proyecto** (icono de disquete).
6. Presione el botón **Implementar** > **Nueva implementación**.
7. Seleccione el tipo de implementación como **Aplicación web**.
8. Configure la opción **Quién tiene acceso** como *Cualquier persona* (o según las políticas de seguridad de su organización) y presione **Implementar**.
9. ¡Listo! Copie la URL proporcionada para acceder a su nuevo Dashboard de INFOTEP.
