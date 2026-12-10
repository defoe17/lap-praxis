# LAP Training

Responsive Landingpage für praxisnahe Online-LAP-Vorbereitung in Medien, E-Commerce und Reisebüro. Das Projekt verwendet HTML, CSS und JavaScript ohne externe npm-Pakete. Die Vercel-Funktion speichert Anfragen serverseitig in Supabase.

## Lokal starten

1. Node.js 22 installieren.
2. Im entpackten Projektordner `npm run dev` ausführen.
3. http://127.0.0.1:3000 öffnen. Die Seite läuft sofort. Für echte Anfragen die Datenbank wie unten konfigurieren und die Variablen aus `.env.example` in eine lokale `.env.local` übernehmen. Danach den Server neu starten.
4. `npm run build` erzeugt die statischen Dateien im Ordner `dist`.

## Supabase verbinden

1. In Supabase ein Projekt anlegen und den **SQL Editor** öffnen.
2. Den Inhalt von `supabase/migrations/202612020001_anfragen.sql` einmal ausführen.
3. In den Projekteinstellungen die Projekt-URL und unter **API Keys** einen Secret Key mit Präfix `sb_secret_` holen.
4. Im **Table Editor** unter `anfragen` findest du die gespeicherten Formularanfragen.

## Auf Vercel bereitstellen

1. Den Inhalt des entpackten Projektordners in ein Git-Repository übernehmen, inklusive `api`, `public`, `scripts`, `supabase` und `vercel.json`. `.env.local` bleibt lokal.
2. In Vercel ein neues Projekt aus dem Repository importieren und den Projektordner als Root Directory verwenden.
3. Die Variablen `SUPABASE_URL` und `SUPABASE_SECRET_KEY` unter **Environment Variables** setzen. Den Secret Key ausschließlich serverseitig verwenden.
4. Deployen und eine Testanfrage absenden. Prüfen, ob sie in Supabase gespeichert wird. Preview-Deployments bei Bedarf mit einem separaten Supabase-Projekt verbinden.

## Inhalte vor der Veröffentlichung

- Arbeitstitel, Kursformate und Beispielaufgabe in `index.html` an dein Angebot anpassen.
- Betreiberangaben und Datenschutzerklärung ergänzen und im Footer verlinken.
- Für eine öffentlich beworbene Seite bei Bedarf eine Rate-Limit-Regel für `POST /api/anfragen` in Vercel einrichten. Das Formular enthält ein Honeypot-Feld.
- Der enthaltene Ablauf deckt Kursanfragen ab. Die Anfragen werden im Supabase Table Editor bearbeitet.

## Dokumentation

- [Vercel Functions](https://vercel.com/docs/functions)
- [Supabase API Keys](https://supabase.com/docs/guides/api/api-keys)
