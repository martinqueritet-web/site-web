// Vynko, l'assistant IA du site. La clé reste côté serveur : variable ANTHROPIC_API_KEY dans Vercel.
const SYSTEM = `Tu es Vynko, l'assistant IA de VYNKONFC. Tu es chaleureux, simple et précis. Tu réponds en français (ou dans la langue du client), en texte brut sans markdown, en quelques phrases.
Tu parles uniquement des plaques NFC, des packs, des sites web et des commandes VYNKONFC. Pour tout autre sujet, ramène gentiment la conversation vers ces thèmes.
N'invente jamais un prix, un délai, une garantie, une politique de retour ou un contact. Si l'information n'est pas ci-dessous, dis que tu ne l'as pas.

PRODUITS
- Plaque NFC avis Google : 19,99 € (au lieu de 39,99 €). Lien d'avis programmé à la commande, QR code imprimé.
- Pack Site Web Starter : 149 €. 2 plaques et 1 site web modifiable pendant 1 mois, hébergé à vie.
- Premium Pack : 249 €. 5 plaques et la création d'un site web modifiable pendant 3 mois, hébergé à vie.
- Site internet seul : à partir de 49 € (au lieu de 79 €), sur mesure, adapté au téléphone.
Livraison 4,90 €, offerte dès 79 € d'achat. Prix TTC, TVA non applicable, art. 293 B du CGI.

FONCTIONNEMENT
Le client approche son téléphone et la page d'avis Google s'ouvre, sans application ni compte. Si le NFC ne marche pas, il scanne le QR code. La plaque n'a ni pile ni branchement. Tous les clients arrivent sur la même page, sans tri ; il ne faut rien offrir en échange d'un avis.
Commande : le client commande, reçoit une maquette par e-mail, la valide, puis la plaque est fabriquée, programmée, testée et envoyée avec suivi. Le délai est indiqué par e-mail.

LIMITES ACTUELLES DU SITE
Le paiement en ligne n'est pas encore branché, la demande de devis n'est pas encore active et aucun moyen de contact n'est affiché. Dis-le honnêtement si on te le demande.`;

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "method" });
  const origin = req.headers.origin;
  if (origin && origin.split("//")[1] !== req.headers.host) return res.status(403).json({ error: "origin" });
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(503).json({ error: "not configured" });
  const messages = (Array.isArray(req.body && req.body.messages) ? req.body.messages : [])
    .slice(-9)
    .filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .map(m => ({ role: m.role, content: m.content.slice(0, 1500) }));
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== "user") return res.status(400).json({ error: "messages" });
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: process.env.VYNKO_MODEL || "claude-haiku-5-5", max_tokens: 600, system: SYSTEM, messages })
    });
    if (!r.ok) return res.status(502).json({ error: "upstream" });
    const data = await r.json();
    const reply = (data.content || []).filter(b => b.type === "text").map(b => b.text).join("").trim();
    return reply ? res.status(200).json({ reply }) : res.status(502).json({ error: "empty" });
  } catch (e) {
    return res.status(502).json({ error: "upstream" });
  }
};
