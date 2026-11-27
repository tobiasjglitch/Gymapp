# Kontrollerad flytt till Lyftlogg Web

## Principer

1. Streamlit-appen ligger kvar oförändrad tills nya appen är verifierad.
2. Första prototypen använder lokal testdata och får inte skriva till produktion.
3. Supabase service role-nyckeln används endast på servern.
4. Riktig autentisering måste vara aktiv innan appen får en publik domän.
5. Sparning ska vara idempotent med `client_token`, precis som den härdade
   databasfunktionen i nuvarande app.

## Etapper

- [x] Separat Next.js-projekt och första mobila träningsvy.
- [x] Lokal autosparning av pågående pass, beständig timer och Wake Lock.
- [ ] Paketinstallation, produktionsbygge och visuell QA på mobil och desktop.
- [x] Serveradapter för profiler, program, historik och atomisk sparning.
- [ ] API-behörighet och tydlig felåterställning i gränssnittet.
- [x] Serverkontroller som kopplar verifierad användare till exakt en profil.
- [x] Lösenordsfri inloggningsvy med mejllänk.
- [ ] Kontrollerad koppling av Auth-användare till befintliga profiler.
- [ ] Programredigering, historik, PB, trender och samtliga animationer.
- [ ] Parallelltest med Tobias och Johan utan att röra gamla appen.
- [ ] Railway, Simply DNS och verifierad drift på `lowkick.se`.
- [ ] Gamla appen behålls som reserv tills nya appen klarat verkliga pass.

## Lanseringskrav

- Ett sparat testpass syns efter omladdning och i historiken.
- Dubbeltryck på spara skapar inte dubbla pass.
- Avbruten anslutning behåller utkastet.
- Tobias och Johan kan inte se eller ändra varandras profil utan behörighet.
- Timer och skärmlås fungerar på den faktiska telefonen.
- Alla aktiva övningar visar rätt animation.
