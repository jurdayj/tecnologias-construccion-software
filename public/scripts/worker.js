// Escucha el mensaje enviado desde main.js
self.onmessage = (event) => {
  const csvContent = event.data;

  if (!csvContent || typeof csvContent !== "string") {
    self.postMessage({ headers: [], rows: [] });
    return;
  }

  // 1. Dividir el contenido por saltos de línea (\r\n o \n)
  const lines = csvContent
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length === 0) {
    self.postMessage({ headers: [], rows: [] });
    return;
  }

  // 2. Extraer la cabecera (primera línea)
  const headers = lines[0].split(",").map((col) => col.trim());

  // 3. Procesar las filas de datos restantes
  const rows = lines.slice(1).map((line) => {
    return line.split(",").map((col) => col.trim());
  });

  console.log(`[Worker] Procesadas ${lines.length} líneas en segundo plano sin bloquear la UI.`);

  // 4. Enviar los datos estructurados de vuelta a main.js
  self.postMessage({ headers, rows });
};