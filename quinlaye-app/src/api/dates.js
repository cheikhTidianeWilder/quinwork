/**
 * Retourne la date du jour en format YYYY-MM-DD selon le fuseau horaire local.
 * Contrairement à new Date().toISOString() qui retourne UTC, cette fonction
 * utilise l'heure locale de l'utilisateur.
 */
export function getToday() {
  const d = new Date();
  const year  = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day   = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
