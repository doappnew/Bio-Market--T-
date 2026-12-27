// Code d'éveil : l'application s'appelle elle-même toutes les 4 minutes par son adresse publique.
// Render compte cet appel comme une visite : le service gratuit ne s'endort plus (il s'endort après 15 min sans visite).
// L'adresse vient de RENDER_EXTERNAL_URL (fournie par Render) ou de APP_URL.
const MIN = 4 * 60 * 1000;

export function startKeepAlive() {
  const base = (process.env.RENDER_EXTERNAL_URL || process.env.APP_URL || '').replace(/\/$/, '');
  if (!base || process.env.KEEP_ALIVE === 'off') return;
  const ping = async () => {
    try {
      const r = await fetch(`${base}/api/health?db=1`, { signal: AbortSignal.timeout(30000) });
      if (!r.ok) console.log(`éveil: réponse ${r.status}`);
    } catch (e) {
      console.log(`éveil: échec (${e.name})`);
    }
  };
  setTimeout(ping, 30 * 1000);
  setInterval(ping, MIN).unref?.();
  console.log(`éveil actif : ${base} toutes les 4 min`);
}
