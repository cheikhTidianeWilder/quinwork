/**
 * Extrait le message d'erreur lisible depuis une réponse API Laravel.
 * Gère : erreurs de validation (errors.field[0]), messages simples, et erreurs réseau.
 */
export function getApiError(err, fallback = 'Une erreur est survenue. Veuillez réessayer.') {
  if (!err?.response) {
    return 'Impossible de contacter le serveur. Vérifiez votre connexion.';
  }

  const { status, data } = err.response;

  // Erreurs de validation Laravel (422) : { errors: { field: ['message'] } }
  if (data?.errors) {
    const firstKey = Object.keys(data.errors)[0];
    const firstMsg = data.errors[firstKey]?.[0];
    if (firstMsg) return firstMsg;
  }

  // Message simple : { message: '...' }
  if (data?.message) return data.message;

  // Codes HTTP courants
  if (status === 401) return 'Session expirée. Veuillez vous reconnecter.';
  if (status === 403) return 'Vous n\'avez pas la permission d\'effectuer cette action.';
  if (status === 404) return 'Ressource introuvable.';
  if (status === 422) return 'Les données saisies sont invalides.';
  if (status === 500) return 'Erreur interne du serveur. Contactez l\'administrateur.';

  return fallback;
}

/**
 * Retourne un objet { champ: 'message' } pour les erreurs de validation.
 * Utile pour afficher les erreurs inline sous chaque champ.
 */
export function getFieldErrors(err) {
  if (!err?.response?.data?.errors) return {};
  const raw = err.response.data.errors;
  const result = {};
  for (const [key, messages] of Object.entries(raw)) {
    result[key] = messages[0];
  }
  return result;
}
