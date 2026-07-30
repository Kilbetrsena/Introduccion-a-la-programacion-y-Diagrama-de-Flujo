# Sistema de Control y Dashboard - Ejecución Zona Franca (INFOTEP)

Este repositorio contiene los archivos de código fuente para implementar una aplicación web moderna (compatible con escritorio y dispositivos móviles) de control de ejecución de Zona Franca para **INFOTEP**.

El sistema utiliza **Google Apps Script** como servidor backend ligero y base de datos con **Google Sheets** (hojas "Datos" y "Egresados") y una interfaz web vanguardista construida con **Tailwind CSS**, **FontAwesome** y **Chart.js** en el frontend.

## Estructura de Archivos

- `Code.js`: Contiene las funciones de backend de Google Apps Script (`doGet`, validación de login mediante RNC, obtención de registros filtrados de empresas, y consulta de estudiantes egresados).
- `Index.html`: El frontend completo de la aplicación que incluye la pantalla de login, barra de navegación interactiva estilo POS, panel de métricas con cálculo de trimestres, gráficos interactivos e integrados (Gráfico de torta/donas, de barra de ejecución y de tendencia temporal), tablas con búsqueda y filtros por fecha, buscador en tiempo real de egresados y el exportador directo a Excel (.xls).

---

## Instrucciones de Instalación en Google Apps Script

### 1. Requisitos Previos (Base de Datos)
Asegúrese de tener un archivo en su Google Drive con el nombre exacto de **`Ejecucion Zona Franca`** (Tipo de archivo: Google Sheets). Este libro de cálculo debe poseer al menos dos hojas:

#### Hoja 1: `Datos`
Debe contener las siguientes columnas en su primera fila (Cabecera):
`CODIGO`, `ID_PLANIFICACION`, `ACCION FORMATIVA`, `FECHA INICIO`, `FECHA TERMINO`, `TOTAL PARTICIPANTES`, `TOTAL EGRESADOS`, `DURACION`, `HORAS EJECUTADAS`, `DEPARTAMENTO`, `ASESOR`, `RNC`, `EMPRESA`, `LOCAL IMPARTE`, `ESTADO`, `FECHA ASESOR ENVIA`, `FECHA REGISTRO RECIBE`, `COMENTARIO`, `MODALIDAD`, `SALIDA`.

#### Hoja 2: `Egresados`
Debe contener las siguientes columnas en su primera fila:
`CODIGO`, `ID_Egresado`, `Nombre Completo`, `Calificación`.

---

### 2. Creación del Proyecto de Apps Script
1. Abra el archivo de Google Sheets **Ejecucion Zona Franca**.
2. En el menú superior, diríjase a **Extensiones** > **Apps Script**.
3. Se abrirá el editor de proyectos de Google Apps Script. Puede renombrar el proyecto como `Portal Ejecucion Zona Franca`.

---

### 3. Incorporación del Código
1. En la barra lateral izquierda del editor de Apps Script, seleccione el archivo por defecto llamado `Código.gs`.
2. Reemplace todo el contenido existente con el código provisto en el archivo **`Code.js`** de este repositorio. Guarde el archivo (`Ctrl + S` o `Cmd + S`).
3. Haga clic en el botón de añadir archivo (**+**) junto a la sección de Archivos y seleccione **HTML**.
4. Nombre a este nuevo archivo como **`Index`** (el sistema le agregará automáticamente la extensión `.html`).
5. Copie y pegue todo el contenido del archivo **`Index.html`** de este repositorio reemplazando el código de plantilla. Guarde los cambios.

---

### 4. Implementación y Publicación de la Aplicación Web
Para publicar la aplicación web de manera que las empresas puedan acceder con su RNC:

1. En la esquina superior derecha del editor, haga clic en el botón azul **Implementar** (Deploy) y seleccione **Nueva implementación** (New deployment).
2. Haga clic en el icono de engranaje de configuración junto a "Seleccionar tipo" y elija **Aplicación web** (Web app).
3. Complete los siguientes campos de configuración:
   - **Descripción**: `Versión Inicial Dashboard Zona Franca`.
   - **Ejecutar como**: Seleccione **"Tú"** (Su cuenta de correo, para que el script pueda leer el Google Sheet en su Drive).
   - **Quién tiene acceso**: Seleccione **"Cualquiera"** (Cualquier usuario o empresa con el enlace de la aplicación web podrá acceder al portal usando su RNC).
4. Haga clic en el botón **Implementar**.
5. Si es la primera vez que implementa el script, Google le solicitará que otorgue permisos ("Autorizar acceso"). Siga los pasos de autorización de su cuenta de Google de forma segura.
6. Copie el enlace de la **URL de la aplicación web** generado. ¡Este será el enlace para ingresar al portal desde dispositivos móviles y de escritorio!

---

## Características de Diseño Visual y de Experiencia de Usuario (UX)

1. **Colores Corporativos Modernizados**: Se utilizan los colores oficiales de **INFOTEP** (`#002F6C` Deep Blue y `#FFCC00` Yellow) combinados con sombras suaves y fondos claros en escala de grises de Tailwind CSS, logrando una estética visual limpia, ejecutiva y fácil de leer.
2. **Tablero de Rendimiento POS-Style**: Las 8 métricas principales del Dashboard poseen colores frescos y vivos en degradados dinámicos con iconos representativos de **FontAwesome** escalables al pasar el cursor.
3. **Optimización Móvil**: Barra de navegación lateral colapsable automáticamente en smartphones para evitar obstrucciones y maximizar el espacio de las tablas de datos.
4. **Interactividad Trimestral**: El indicador de trimestres calcula de forma autónoma el avance por periodos según la fecha más antigua de registro de la empresa activa y permite desplegar detalles específicos con un clic de forma fluida.
