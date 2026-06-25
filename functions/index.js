/**
 * Import function triggers from their respective submodules:
 *
 * const {onCall} = require("firebase-functions/v2/https");
 * const {onDocumentWritten} = require("firebase-functions/v2/firestore");
 *
 * See a full list of supported triggers at https://firebase.google.com/docs/functions
 */

const admin = require("firebase-admin");
const {setGlobalOptions} = require("firebase-functions");
const {onCall, HttpsError} = require("firebase-functions/v2/https");
const logger = require("firebase-functions/logger");

// Inicializa la aplicación de Firebase Admin.
// Esto permite que las funciones accedan a servicios como Firestore, Auth, etc.
// admin.initializeApp() debe llamarse una sola vez antes de cualquier otro uso del SDK Admin.
admin.initializeApp();

// For cost control, you can set the maximum number of containers that can be
// running at the same time. This helps mitigate the impact of unexpected
// traffic spikes by instead downgrading performance. This limit is a
// per-function limit. You can override the limit for each function using the
// `maxInstances` option in the function's options, e.g.
// `onRequest({ maxInstances: 5 }, (req, res) => { ... })`.
// NOTE: setGlobalOptions does not apply to functions using the v1 API. V1
// functions should each use functions.runWith({ maxInstances: 10 }) instead.
// In the v1 API, each function can only serve one request per container, so
// this will be the maximum concurrent request count.
setGlobalOptions({ maxInstances: 10 });

// Create and deploy your first functions
// https://firebase.google.com/docs/functions/get-started

// ──────────────────────────────────────────────
// deleteItem — Elimina un documento de Firestore
// ──────────────────────────────────────────────
// Esta función onCall recibe desde el cliente:
//   { collectionName: string, docId: string }
//
// Validaciones de seguridad:
//   1. Se verifica que ambos parámetros existan y sean strings no vacíos.
//      Si faltan, se rechaza la petición con un error 'invalid-argument',
//      evitando operaciones maliciosas o malformadas desde el cliente.
//   2. El manejo de errores con try-catch captura fallos inesperados
//      (problemas de red, permisos, documentos inexistentes, etc.) y
//      los transforma en un error 'internal' estándar, sin exponer
//      detalles internos de la base de datos al cliente.
//
// Gestión de promesas:
//   La función es async y retorna una Promise. Firebase Functions espera
//   automáticamente a que la Promise se resuelva antes de finalizar la
//   ejecución. Si la Promise se rechaza, el SDK la convierte en un error
//   HttpsError con el código y mensaje indicados.
exports.deleteItem = onCall(async (request) => {
  // Extraer parámetros enviados por el cliente
  const { collectionName, docId } = request.data;

  // Validar que collectionName sea un string no vacío
  if (!collectionName || typeof collectionName !== "string" || collectionName.trim() === "") {
    throw new HttpsError("invalid-argument", "El parámetro 'collectionName' es obligatorio y debe ser un string válido.");
  }

  // Validar que docId sea un string no vacío
  if (!docId || typeof docId !== "string" || docId.trim() === "") {
    throw new HttpsError("invalid-argument", "El parámetro 'docId' es obligatorio y debe ser un string válido.");
  }

  try {
    // Obtener referencia al documento dentro de la colección especificada
    // y eliminarlo de Firestore.
    // admin.firestore() devuelve una instancia de Firestore que reutiliza
    // la inicialización hecha con admin.initializeApp().
    // La llamada a .delete() retorna una Promise que se resuelve cuando
    // la operación se completa en el servidor.
    await admin.firestore().collection(collectionName).doc(docId).delete();

    // Retornar un objeto de éxito al cliente.
    // La estructura de la respuesta queda a criterio del frontend.
    return { success: true, message: `Documento '${docId}' eliminado de '${collectionName}'.` };
  } catch (error) {
    // Si ocurre cualquier error en la operación (e.g., el documento no
    // existe, problemas de permisos, fallo de red), se registra en
    // Cloud Logging para depuración interna...
    logger.error("Error al eliminar documento en Firestore:", error);

    // ...y se lanza un HttpsError de tipo 'internal' para que el cliente
    // reciba una respuesta de error estandarizada sin exponer detalles
    // internos de la infraestructura.
    throw new HttpsError("internal", `Error interno al eliminar el documento: ${error.message}`);
  }
});
