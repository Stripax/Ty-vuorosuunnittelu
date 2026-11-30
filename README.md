# Ensimmäinen testiversio

Suunnittelijan paikallinen testiversio sisältää työympäristön, osastojen, työntekijöiden ja vuorokoodien hallinnan, 1–12 viikon vuorolistan käsin muokkauksen sekä SQLite-tallennuksen. Henkilöstötavoitteet, päiväkohtaiset poikkeukset, vajausilmoitukset, yövuorot, palkattomat tauot ja päällekkäisyyksistä puhdistettu tuntiyhteenveto ovat mukana.

Työntekijöiden kirjautuminen ja näkymät, toiveet, listojen luonnos- ja valmis-tilat, poissaolot ja tuntihyvitykset, sisäiset ilmoitukset sekä lepoaika- ja työpäivärajat kuuluvat seuraavaan toteutusvaiheeseen. Alla olevat vaatimukset kuvaavat myös näitä vielä toteuttamattomia ominaisuuksia.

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

Tämä testiversio on yhden suunnittelijan paikallinen työtila ilman kirjautumista. Käytä kokeilutietoja. Tallennus tehdään **Tallenna muutokset** -painikkeella. Lomakkeen **Ota käyttöön** muuttaa työtilaa, mutta pysyvä tallennus tehdään erikseen. **Avaa tallennetut** palauttaa viimeisen tietokantaan tallennetun tilanteen; tallentamattomien muutosten hylkääminen varmistetaan.

## Kokeile ensimmäiseksi

1. Paina aloitusnäkymässä **Lisää esimerkkiosastot ja työntekijät**. Se lisää kokoonpanon (A/B/C: 15 henkilöä), maalauksen (A: 6, B: 3) ja kuusi kuvitteellista työntekijää. Henkilöstövajeet ovat esimerkissä tarkoituksellisia.
2. Luo **Uusi lista** ja valitse aloituspäivä sekä 1–12 viikon kesto. Oletuskesto on kolme viikkoa.
3. Lisää työvuoro työntekijän päiväsolusta. Osasto on oletuksena kotiosasto; osastosuodatinta käytettäessä valittuna on suodattimen osasto. Poista tai vaihda vuoro avaamalla sama solu (vaihto tehdään poistamalla vanha ja lisäämällä uusi).
4. Kokeile samaan aikaan samaa työntekijää toiselle osastolle. Saat huomautuksen, mutta voit tallentaa. Tunnit lasketaan kerran, henkilöstö kummallekin osastolle.
5. Tarkista **Henkilöstötilanne** ja **Tuntiyhteenveto**. Lisää Osastot-näkymässä viikonpäivä- ja päivämääräpoikkeuksia. Asetuksista voi vaihtaa ilmoitusrajojen yhteisen laskentatavan.
6. Lisää maanantain soluun yövuoro C. Se alkaa sunnuntaina klo 22 ja päättyy maanantaina klo 06; todelliset päivät näkyvät solussa.
7. Tallenna ja avaa tallennetut tiedot uudelleen tai käynnistä palvelin uudestaan. Tietojen pitää säilyä.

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

# Ongelma

Usean osaston työvuorolistassa suunnittelijan pitää huomioida samanaikaisesti osastojen henkilöstötarve, työntekijöiden käytettävyys ja erilaiset työvuorot. Muutos yhden henkilön vuoroon voi jättää toiselle osastolle miehitysvajeen tai aiheuttaa päällekkäisen varauksen.

Projektin tavoitteena on helpottaa listan laatimista ja tarkistamista sekä osastojen henkilöstömäärien tasapainottamista työntekijöiden vuorotoiveita huomioitaessa. Ensimmäinen versio tukee käsin suunnittelua. Automaattinen vuorojen muodostaminen lisätään myöhemmin.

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

Järjestelmä ilmoittaa, jos henkilölle merkitään päällekkäisiä vuoroja, vuoro osuu poissaoloon tai osastolta puuttuu tarvittava miehitys. Ilmoituksesta käy ilmi, mitä henkilöä, osastoa tai päivää se koskee. Tarkistuksia käytetään käsin laaditulle listalle ja myöhemmin myös automaattisesti muodostetulle listalle.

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
