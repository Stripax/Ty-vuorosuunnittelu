# Ensimmäinen testiversio

Suunnittelijan paikallinen testiversio sisältää työympäristön, osastojen, työntekijöiden ja vuorokoodien hallinnan, 1–12 viikon vuorolistan käsin muokkauksen, automaattisuunnittelun esikatseluineen sekä SQLite-tallennuksen. Henkilöstötavoitteet, päiväkohtaiset poikkeukset, vajausilmoitukset, yövuorot, palkattomat tauot ja päällekkäisyyksistä puhdistettu tuntiyhteenveto ovat mukana.

Listoilla on tilat **Keskeneräinen**, **Luonnos** ja **Valmis**. Mukana ovat työntekijän näkymä, vuoro-, vapaa- ja lomatoiveet, sairausilmoitusten kuittaus, poissaolojen tuntihyvitykset, työntekijöiden keskinäiset vuoronvaihdot ja sisäiset ilmoitukset. Roolin ja työntekijän valitsimilla voi kokeilla koko käsittelyketjua. Varsinainen kirjautuminen sekä lepoaika- ja työpäivärajat jäävät myöhempään vaiheeseen.

## Käynnistä paikallisesti

Tarvitset .NET 10 SDK:n tai uudemman sekä Node.js 22.18:n tai uudemman (testit käyttävät TypeScriptin suorittamista Nodella).

Suorita projektin juuresta ensimmäisessä PowerShell-ikkunassa:

```powershell
dotnet restore backend/backend.csproj
dotnet run --project backend/backend.csproj --launch-profile http
```

Toisessa PowerShell-ikkunassa:

```powershell
cd client
npm ci
npm run dev -- --hostname 127.0.0.1
```

Avaa [Vuorovahti](http://127.0.0.1:3000). Palvelin toimii oletuksena osoitteessa http://localhost:5073. Käyttöliittymä välittää `/api`-pyynnöt palvelimelle. Tarvittaessa määritä käyttöliittymälle ympäristömuuttuja `PLANNER_API_URL` ennen käynnistystä.

Tämä on paikallinen testityötila ilman kirjautumista. Yläreunan roolivalitsin vaihtaa suunnittelijan ja työntekijän näkymän; työntekijävalitsin valitsee testattavan henkilön. Valitsimet eivät ole käyttäjätunnistus tai käyttöoikeussuojaus. Käytä kokeilutietoja. Tallennus tehdään **Tallenna muutokset** -painikkeella. Lomakkeen **Ota käyttöön** muuttaa työtilaa, mutta pysyvä tallennus tehdään erikseen. Tallennuksen tilateksti kertoo myös tallentamattomista muutoksista.

**Avaa tallennetut** avaa valitsimen, jossa näkyvät tallennettujen listojen nimet, ajanjaksot ja Keskeneräinen/Luonnos/Valmis-tilat. Valitse avattava lista. Jos työtilassa on muutoksia, voit tallentaa ja avata, hylätä muutokset ja avata tai peruuttaa. Tallennus ja hylkääminen koskevat koko työtilan muutoksia, myös perustietoja. Valitsin ei ole saman listan aiempien versioiden historia.

**Merkitse valmiiksi** tallentaa työtilan muutokset ja valitun listan Valmis-tilan samalla kertaa. Valmis lista pysyy valmiina myös muokattaessa; muokkaukset tallennetaan tavallisesti. **Palauta keskeneräiseksi** vaihtaa tilan ja tallentaa muutokset. Henkilöstövajaukset tai päällekkäisyyshuomautukset eivät estä valmiiksi merkitsemistä. Aiemmat listat avautuvat keskeneräisinä ilman tietojen poistamista.

Jos palvelin on jo käynnissä, pysäytä se omasta terminaalista tai Visual Studiosta ja käynnistä uudelleen muutosten jälkeen. Näin myös palvelimen uudet tilat ja työympäristövaihtoehto tulevat käyttöön.

## Kokeile ensimmäiseksi

1. Paina aloitusnäkymässä **Lisää esimerkkiosastot ja työntekijät**. Se lisää kokoonpanon (A/B/C: 15 henkilöä), maalauksen (A: 6, B: 3) ja kuusi kuvitteellista työntekijää. Henkilöstövajeet ovat esimerkissä tarkoituksellisia.
2. Luo **Uusi lista** ja valitse aloituspäivä sekä 1–12 viikon kesto. Oletuskesto on kolme viikkoa.
3. Lisää työvuoro työntekijän päiväsolusta. Ensimmäisen lisäyksen oletusosasto on kotiosasto tai osastosuodattimen osasto. Tämän jälkeen saman työntekijän viimeksi onnistuneesti lisätyn vuoron koodi ja osasto ovat oletuksena. Muisti on työntekijäkohtainen ja säilyy samalla selaimella myös sivun uudelleenavaamisen jälkeen (selaimen paikallinen tallennus). Varatussa solussa ei näy plusmerkkiä. Poista tai vaihda vuoro avaamalla sama solu (vaihto tehdään poistamalla vanha ja lisäämällä uusi).
4. Kokeile samaan aikaan samaa työntekijää toiselle osastolle. Saat huomautuksen, mutta voit tallentaa. Tunnit lasketaan kerran, henkilöstö kummallekin osastolle.
5. Tarkista **Henkilöstötilanne** ja **Tuntiyhteenveto**. Lisää Osastot-näkymässä viikonpäivä- ja päivämääräpoikkeuksia. Asetuksista voi vaihtaa ilmoitusrajojen yhteisen laskentatavan.
6. Lisää maanantain soluun yövuoro C. Se alkaa sunnuntaina klo 22 ja päättyy maanantaina klo 06; todelliset päivät näkyvät solussa.
7. Paina **Merkitse valmiiksi** ja avaa lista uudelleen **Avaa tallennetut** -valitsimesta. Valmis-tilan ja tietojen pitää säilyä myös palvelimen uudelleenkäynnistyksessä. Kokeile lisäksi **Palauta keskeneräiseksi** -painiketta.

## Työntekijän toimintojen kokeilu

1. Luo osastot, työntekijät ja vuorolista suunnittelijana. **Julkaise luonnos** tai **Merkitse valmiiksi** tallentaa listan ja tuo sen työntekijöiden nähtäväksi. Keskeneräinen lista pysyy piilossa.
2. Vaihda yläreunasta rooliksi **Työntekijä** ja valitse henkilö. Näet ensin omat vuorot, sitten kotiosaston ja kaikkien osastojen välilehdet. Myös henkilöstöhuomautukset ja varoitukset näkyvät julkaistussa listassa.
3. **Uusi pyyntö tai ilmoitus** lähettää vuoro-, vapaa- tai lomatoiveen, sairausilmoituksen tai vuoronvaihdon. Toiveilla ei ole määräaikaa, ja niitä voi lähettää myös ennen listan luomista. Vuoron **Ehdota muutosta** kohdistaa ehdotuksen juuri kyseiseen vuoroon.
4. **Pyynnöt ja poissaolot** näyttää omat ja sinulle osoitetut vaihtoehdotukset. Odottavaa omaa pyyntöä voi muokata tai sen voi perua. **Kaikki ja historia** näyttää käsitellytkin pyynnöt ja hylkäysten perustelut. Vahvistetulle vapaalle tai lomalle voi pyytää peruutusta; sairausjaksolle voi ilmoittaa korjatut päivät.
5. Vaihda suunnittelijaksi ja avaa **Pyynnöt ja ilmoitukset**. Toiveen voi hyväksyä tai hylätä perustelulla. Sairausilmoituksen voi vain kuitata. Käsittely tallentuu heti ja tallentaa ensin mahdolliset suunnittelijan omat muutokset. Pyyntöjono ja valikon laskuri päivittyvät automaattisesti viiden sekunnin välein sekä palattaessa välilehdelle. Tallentamattomat vuoromuutokset säilyvät. **Päivitä pyynnöt** hakee tiedot myös käsin.
6. Vuoronvaihdossa ehdottaja valitsee oman vuoronsa ja toisen työntekijän vuoron. Vaihda toiseksi työntekijäksi ja anna suostumus. Suunnittelija hyväksyy vaihdon lopullisesti; molemmat vuorot siirtyvät samalla tallennuksella. Jos alkuperäinen vuoro muuttui tai vaihto rikkoo poissaolo- tai vuorosääntöä, vaihto ei tallennu.
7. Kuittauksen tai hyväksynnän jälkeen poissaolo näkyy listassa. Alkuperäinen vuoro säilyy taustalla ja näkyy suunnittelijan päiväsolun tiedoissa. Työntekijät näkevät listassa vain **Poissa**. Henkilöstö- ja työtuntimäärät päivittyvät, ja lomien sekä sairauspoissaolojen hyvitykset näkyvät tuntiyhteenvedossa.
8. **Ilmoitukset** kertoo pyynnöistä, päätöksistä, julkaisemisesta ja omien julkaistujen vuorojen muutoksista. Ilmoituksen voi merkitä luetuksi. Työntekijän **Päivitä näkymä** hakee uusimmat tiedot.

Hyväksytty vuorotoive korvaa kohdepäivän aiemmat vuorot valitussa listassa. Jos ajalle ei ole listaa, hyväksytty toive säilyy ja siirtyy myöhemmin luotavaan listaan tallennettaessa. Päällekkäisten listojen tapauksessa suunnittelija valitsee kohdelistan. Henkilöstövaje ei estä käsittelyä tai julkaisemista.

## Vuorokoodien ja osastojen uudet asetukset

- **Asetukset → Vuorokoodit A–R → Muokkaa:** koodikirjaimen voi vaihtaa käyttämättömään kirjaimeen. Vaihto päivitetään kaikkien listojen vuoroihin, henkilöstötavoitteisiin ja osastojen koodivalikoimiin. Vanhojen vuorojen kellonajat ja tauot säilyvät. Oletusaikojen muokkaus vaikuttaa vain uusiin vuoroihin.
- Jätä koodin molemmat oletusajat tyhjiksi, jos ajat annetaan työntekijälle vuoroa lisättäessä. Varsinaisessa vuorossa molemmat ajat ovat pakollisia. Kelloajat muistetaan työntekijäkohtaisesti samalla selaimella. Manuaalinen yövuoro kohdistuu päivälle samojen sääntöjen mukaan kuin tavallinen yövuoro.
- **Asetukset → Vuorojärjestelyjen vaihtoehdot:** anna vaihtoehdot yksi nimi riville. Osaston lomake näyttää ne pudotusvalikossa. Muu-vaihtoehto avaa oman nimen tekstikentän. Nimet eivät automaattisesti määritä työpäiviä, vuoroja tai vuorokiertoa.
- **Asetukset → Osastojen sallitut vuorot:** valitse kaikki vuorokoodit tai vain osastolla sallitut koodit. Osaston vaihtaminen vuoronlisäyksessä päivittää koodivalikon. Vanhat vuorot säilyvät, vaikka koodi ei enää olisi sallittu uusille vuoroille.
- **Työvuorolista → Työntekijöittäin:** valitse Järjestä rivit -valikosta nimi, kotiosasto tai vuorokoodi. Valinta järjestää rivit heti. Voit tämän jälkeen vaihtaa suunnaksi nousevan tai laskevan. Oletusjärjestys samassa Järjestä rivit -valikossa palauttaa alkuperäisen lisäysjärjestyksen; suuntavalinta ei ole silloin käytössä. Vuorokoodin perusteella järjestettäessä valitaan myös päivä. Tyhjät päivät ovat viimeisinä molemmissa suunnissa.

Kaikki asetusten ja koodien muutokset tallennetaan lopuksi **Tallenna muutokset** -painikkeella.

## Automaattinen vuorosuunnittelu

1. Avaa **Asetukset → Viikoittaiset vuorokierrot → Lisää vuorokierto**. Anna nimi ja valitse kullekin kierron viikolle vuorokoodi, esimerkiksi A → B → C. Nuolilla voi vaihtaa viikkojen järjestystä. Sama koodi saa toistua kierrossa. Kierto voi olla 1–52 viikon pituinen.
2. Valitse osastolle kierto. Määritä jokaiselle sen työntekijälle aloitusmaanantai ja aloitusvaihe. Esimerkiksi Aino aloittaa vaiheesta A ja Mikko vaiheesta B samalla viikolla. Paina **Ota osaston kierto ja aloitukset käyttöön**, sitten **Tallenna muutokset**.
3. Kierto vaihtuu maanantaisin ja jatkuu listasta toiseen aloitusviikon perusteella. Kotiosaston kierto seuraa työntekijää myös toiselle osastolle. Osaston vuorojärjestelyn kuvaava nimi on erillinen asetus.
4. Avaa tai luo vuorolista ja paina **Suunnittele automaattisesti**. Oletus **Täydennä vain tyhjät päivät** säilyttää aiemmat vuorot. **Muodosta koko lista uudelleen** korvaa aiemmat vuorot, mutta säilyttää vahvistettujen poissaolojen taustavuorot, hyväksyttyjen vuorotoiveiden ja vaihtojen vuorot sekä odottavien muutosehdotusten ja vaihtojen alkuperäiset vuorot.
5. Paina **Muodosta esikatselu**. Tarkista ehdotetut vuorot, henkilöstövajeet, toiveiden toteutuminen päivittäin, kiertopoikkeamat, viikkotuntitavoitteiden ylitykset ja jakson tuntiyhteenveto. Esikatselu ei tallenna tai julkaise mitään.
6. **Ota ehdotus käyttöön** siirtää vuorot paikalliseen listaan. **Tallenna muutokset** tallentaa sen. Listan tila säilyy, joten julkaistun listan muutokset tulevat työntekijöille vasta tallennuksesta. Jos tiedot muuttuvat esikatselun jälkeen, ehdotus pitää muodostaa uudelleen.
7. Käsittele toiveet edelleen **Pyynnöt ja ilmoitukset** -näkymässä. Automaatti ei hyväksy tai hylkää yhtäkään toivetta. Hyväksytty vapaa tai loma poistaa henkilön vuoron henkilöstömäärästä, vaikka hyväksyminen jättäisi vajauksen.

Automaatti täyttää osastojen henkilöstötavoitteita työpäivä- ja päivämääräpoikkeuksineen. Se ei lisää tarpeettomia vuoroja tavoitteen täytyttyä. Riittämättömässä henkilöstössä syntyy osittainen ehdotus vajausilmoituksineen. Käsittelemätöntä vapaatoivetta suositaan, mutta siitä voidaan poiketa henkilöstötarpeen vuoksi; vahvistettu vapaa, loma ja kuitattu sairauspoissaolo ovat sitovia nykyisten poissaolosääntöjen mukaan.

Tavoitteiden täyttämisessä suositaan toiveita, kierron mukaista vuoroa ja kotiosastoa. Muita osastoja ja kiertopoikkeamia saa käyttää. Tuntitavoitteen ylitys sallitaan huomautuksella. Automaatti ei lisää päällekkäisiä tai kahta samaan päivään kohdistuvaa työvuoroa työntekijälle. Vuorokoodit ilman oletuskellonaikoja ohitetaan ja ilmoitetaan esikatselussa; aiemmat manuaaliset vuorot säilyvät oletustäydennyksessä.

Tämä toteutus muodostaa ehdotuksen päivä kerrallaan eikä takaa koko jakson parasta mahdollista ratkaisua. Lepoajan ja peräkkäisten työpäivien asetuksia ei vielä ole toteutettu. Vuorokiertoa tai kellonaikoja muuttamalla ei muuteta jo tallennettuja vuoroja.

## Tallennus ja testit

Tietokanta luodaan automaattisesti tiedostoon `database/planner.db`. Varmuuskopioi se palvelimen ollessa suljettuna. Työtila tallennetaan tässä testiversiossa yhtenä versioituna JSON-kokonaisuutena SQLiteen Dapperilla; vanhentunut rinnakkainen tallennus palauttaa HTTP 409:n eikä ylikirjoita uusia tietoja. Erilliset taulut ja käyttäjäoikeudet voidaan lisätä jatkovaiheessa. Tietokannat ja testien aineistot on rajattu pois Gitistä.

```powershell
dotnet build backend/backend.csproj
dotnet run --project tests/Planner.Tests.csproj
node --test tests/planner-ui.test.mjs
./tests/api-smoke.ps1
cd client
npm run build
```

Rajapintatesti käynnistää oman palvelimen vapaaseen porttiin ja käyttää erillistä tietokantaa hakemistossa `tests/.artifacts`. Se ei muuta varsinaisen sovelluksen tietoja. Laskentaoletukset ja vaiheistus on kirjattu [suunnitelmaan](SUUNNITELMA.md).

Jos käynnissä oleva palvelin lukitsee tavallisen käännöskansion, testikäännöksen voi tehdä erilliseen hakemistoon:

```powershell
dotnet build backend/backend.csproj -o tests/.artifacts/backend
./tests/api-smoke.ps1 -BackendDll tests/.artifacts/backend/backend.dll
```

Erillinen käyttöliittymän kokeilu voi tarvittaessa käyttää omaa käännöshakemistoa ympäristömuuttujalla `PLANNER_DIST_DIR` (esimerkiksi `.next-qa`) ja erillistä palvelinta muuttujalla `PLANNER_API_URL`. Tavallinen käynnistys käyttää edelleen `.next`-hakemistoa ja porttia 5073.

# Ongelma

Usean osaston työvuorolistassa suunnittelijan pitää huomioida samanaikaisesti osastojen henkilöstötarve, työntekijöiden käytettävyys ja erilaiset työvuorot. Muutos yhden henkilön vuoroon voi jättää toiselle osastolle miehitysvajeen tai aiheuttaa päällekkäisen varauksen.

Projektin tavoitteena on helpottaa listan laatimista ja tarkistamista sekä osastojen henkilöstömäärien tasapainottamista työntekijöiden vuorotoiveita huomioitaessa. Testiversio tukee käsin suunnittelua ja viikoittaiseen vuorokiertoon perustuvaa automaattisuunnittelua.

Suunnittelussa sovitut vaatimukset ja avoimet kysymykset kirjataan tiedostoon [SUUNNITELMA.md](SUUNNITELMA.md). Toteutus aloitetaan erillisestä pyynnöstä.

# Suunnitellut vaatimukset

## Vuorokoodit

Järjestelmässä voidaan määritellä vuorotyyppejä kirjaimilla A–R. Jokaisella käytössä olevalla koodilla on oma merkitys. Esimerkiksi A voi tarkoittaa aamuvuoroa klo 7–15, B iltavuoroa klo 14–22, C yövuoroa klo 22–7 ja D vapaapäivää. Koodien merkityksiä voi määritellä järjestelmässä, ja työvuorolistassa näkyy käytettyjen koodien selite. Työvuorolle tallennetaan alkamis- ja päättymisaika. Vuoro voi päättyä aloituspäivää seuraavana päivänä.

Koodit ovat työympäristökohtaisia: samalla koodilla on sama merkitys työympäristön kaikilla osastoilla. Pääsääntö on yksi työvuoro työntekijää ja päivää kohden. Eri osastojen päällekkäiset varaukset ovat sallittu poikkeus tähän sääntöön.

Yön yli jatkuva vuoro merkitään päivälle, jolle kertyy enemmän työtunteja. Tasatilanteessa käytetään päättymispäivää. Esimerkiksi su klo 22 – ma klo 06 merkitään maanantaille ja to klo 21 – pe klo 03 perjantaille. Listalla näytetään selkeästi todellinen alkamispäivä ja -aika, myös silloin kun vuoro alkaa kohdistuspäivää edeltävänä päivänä.

Vuorolle käytetään sen päivän henkilöstötavoitetta, jonka kohdalle vuoro merkitään.

## Henkilöt ja osastot

Käyttäjä voi lisätä työympäristöön haluamansa määrän osastoja ja osastoille työntekijöitä. Osastolle määritellään nimi, kuvaus, vuorojärjestely ja vuorokohtaiset henkilöstötavoitteet. Samassa työympäristössä eri osastot voivat toimia eri vuorojärjestelyillä. Ensimmäisessä versiossa jokainen työntekijä voi työskennellä kaikilla osastoilla ja kaikissa vuoroissa, eikä osaamisvaatimuksia huomioida. Jokaisesta vuoromerkinnästä selviää henkilö, päivämäärä, vuorokoodi ja osasto. Järjestelmä tarkistaa vuorojen päällekkäisyydet myös osastojen välillä.

Työntekijät näkevät omat vuoronsa ja voivat toivoa tiettyjä vuoroja sekä vapaapäiviä. Suunnittelija saa poiketa toiveista, jos vuorojen suunnittelu ei onnistu niiden puitteissa.

Työntekijän näkymässä esitetään ensin omat vuorot, sitten oman osaston vuorot ja tämän jälkeen kaikkien osastojen kaikki vuorot. Suunnittelutilassa olevaa listaa ei näytetä työntekijöille.

Työntekijällä on kotiosasto, jota käytetään vuoron oletusosastona. Henkilöstötavoitteet voivat vaihdella viikonpäivittäin ja yksittäisinä päivämäärinä.

## Valittavan pituinen työvuorolista

Suunnittelija valitsee jakson aloituspäivän ja pituuden 1–12 viikosta. Oletuspituus on kolme viikkoa. Järjestelmä avaa valitun pituisen suunnittelunäkymän. Suunnittelija voi lisätä, vaihtaa ja poistaa vuoroja sekä tarkastella listaa henkilöittäin ja osastoittain. Jakso tallennetaan ja voidaan avata myöhemmin muokattavaksi. Seuraavan jakson suunnittelun voi aloittaa aiemman listan pohjalta.

## Listan tarkistus

Saman työntekijän päällekkäiset varaukset eri osastoilla aiheuttavat suunnittelijalle huomautuksen, eivät varoitusta. Ne saa tallentaa huomautuksesta huolimatta myös samalle päivälle poikkeuksena yhden työvuoron sääntöön.

Päällekkäin eri osastoille varattu työntekijä lasketaan kummankin osaston vuoron henkilöstömäärään.

Järjestelmä ilmoittaa, jos henkilölle merkitään päällekkäisiä vuoroja, vuoro osuu poissaoloon tai osastolta puuttuu tarvittava miehitys. Ilmoituksesta käy ilmi, mitä henkilöä, osastoa tai päivää se koskee. Samoja tarkistuksia käytetään käsin laadituille ja automaattisesti muodostetuille listoille.

Käyttäjä määrittelee osaston ja/tai vuoron henkilöstötavoitteen sekä huomautus- ja varoitusrajat. Rajat annetaan henkilömäärinä (oletus) tai prosentteina; molemmissa rajoissa käytetään samaa tapaa. Prosenttiraja muunnetaan tavoitehenkilömäärästä lasketuksi vajerajaksi ja pyöristetään ylöspäin kokonaiseen työntekijään. Henkilöstövajaus ei estä suunnittelua eikä julkaisemista. Huomautukset ja selkeät varoitukset näkyvät vuorolistassa myös julkaisemisen jälkeen. Rajojen tarkennukset on kirjattu suunnitelmaan.

Henkilömäärärajat tarkoittavat puuttuvien työntekijöiden määrää, ja ilmoitus alkaa rajan saavuttamisesta. Henkilöstötavoitteissa yksittäisen päivämäärän poikkeus ohittaa viikonpäivän tavoitteen, joka ohittaa vuoron perustavoitteen.

## Vuorolistan tilat

Vuorolistalla on kolme tilaa: suunnittelu, luonnos ja valmis. Suunnittelutilassa työntekijät eivät näe listaa. Luonnostilassa he voivat tarkastella listaa ja ehdottaa vuorojen vaihtoa sekä vapaapäiviä. Valmis-tilassa lista on valmis käyttöön.

Suunnittelija voi muokata valmista listaa, ja työntekijät voivat ehdottaa siihen muutoksia. Suunnittelija hyväksyy tai hylkää jokaisen muutosehdotuksen. Työntekijän ehdottama muutos näkyy valmiissa listassa vasta hyväksymisen jälkeen.

## Poissaolot

Poissaolot kuuluvat ensimmäiseen versioon. Työntekijä ilmoittaa toivomansa vapaat ja lomat, jotka suunnittelija hyväksyy tai hylkää. Työntekijä ilmoittaa myös sairauspoissaolonsa: suunnittelija kuittaa ilmoituksen, mutta ei voi hylätä sitä. Sairauspoissaolo näkyy vuorolistalla vasta kuittauksen jälkeen.

Hyväksytty vapaapäivä, hyväksytty loma ja kuitattu sairauspoissaolo estävät lähtökohtaisesti työntekijän lisäämisen työvuoroon poissaolon ajalle ja poistavat hänet vuoron henkilöstömäärästä. Sairauspoissaolon kaikki vaikutukset alkavat vasta suunnittelijan kuittauksesta. Poissaolon takia peruuntuneen vuoron alkuperäiset tiedot säilytetään taustalla suunnittelijan tarkasteltaviksi.

Hyväksytyn vapaan poikkeus: to klo 18 – pe klo 02 voidaan lisätä, vaikka perjantai on vapaa, koska alle puolet vuorosta sijoittuu perjantaille. Vuoron lisääminen estetään, jos puolet tai enemmän työtunneista sijoittuu hyväksytylle vapaapäivälle. Sama sääntö koskee hyväksyttyä lomaa.

Kuitatun sairauspoissaolon jälkeen seuraavan työvuoron todellinen aloitusaika saa olla aikaisintaan viimeistä sairauspoissaolopäivää seuraavana päivänä klo 06. Esimerkiksi ma–ke sairauspoissaolon jälkeen seuraava vuoro voi alkaa aikaisintaan torstaina klo 06, riippumatta vuoron listaan merkitystä kohdistuspäivästä.

Työntekijöiden vuorolistanäkymissä poissaolot näytetään vain ”poissa”-merkinnällä. Suunnittelija näkee poissaolon syyn.

## Tuntitavoitteet ja työaikarajat

Ensimmäisessä versiossa työntekijälle määritellään henkilökohtainen viikkotuntitavoite, jonka oletus on 37,5 tuntia. Suunnittelija voi muuttaa tavoitetta. Jakson tavoite on viikkotuntitavoite × jakson viikkomäärä. Tuntinäkymässä näytetään suunnitellut työtunnit, poissaolojen hyvitystunnit, yhteensä, tavoite ja erotus. Päällekkäiset työtunnit lasketaan työntekijälle vain kerran. Vuorokoodille voi määrittää palkattoman tauon, joka vähennetään vuoron kestosta.

Lomista ja sairauspoissaoloista hyvitetään alkuperäisen vuoron työtunnit. Ennen vuorojen suunnittelua hyvitys on viikkotuntitavoite jaettuna viidellä päivää kohden, ja työpäiviksi katsotaan ma–pe. Hyvitystä kertyy vain työpäiviltä; vapaapäivistä ei hyvitetä tunteja.

Suunnittelija voi määrittää työympäristökohtaiset vuorojen välisen lepoajan ja peräkkäisten työpäivien rajat, joiden rikkomisesta näytetään huomautukset.

## Ilmoitukset

Ensimmäisessä versiossa käytetään sovelluksen sisäisiä ilmoituksia uusista toiveista ja muutosehdotuksista, sairausilmoituksista, päätöksistä sekä valmiin listan muutoksista.

# Teknologiat

Sovellus toteutetaan React, C#/.NET, Dapper ja Sqlite teknologioilla.
