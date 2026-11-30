# Työvuorosuunnittelusovelluksen suunnitelma

Päivitetty: 30.11.2026

## Sovittu työjärjestys

- Suunnittelemme sovelluksen yhdessä ennen toteutusta.
- Kirjaamme hyväksytyt päätökset tähän tiedostoon ja päivitämme sitä suunnittelun edetessä.
- Avoimet kysymykset ja ehdotukset erotetaan sovituista päätöksistä.
- Toteutus alkaa vasta käyttäjän erillisestä pyynnöstä.
- Ennen toteutusta luetaan tämä suunnitelma. Uudessa keskustelussa käyttäjä voi ohjata lukemaan tämän tiedoston.

## Tavoite

Sovellus helpottaa käsin tehtävää työvuorosuunnittelua. Nykyisen työn suurin haaste on osastojen työntekijämäärien tasapainottaminen samalla, kun työntekijöiden vuorotoiveita toteutetaan.

## Sovitut toiminnalliset vaatimukset

### Työympäristö ja vuorojärjestelyt

- Käyttäjä valitsee yhden työympäristön seuraavista vaihtoehdoista:
  - Tehdas ja tuotantolaitokset.
  - Sairaalat ja terveydenhuolto.
  - Muu.
- Vuorojen pituudet sekä alkamis- ja päättymisajat ovat määriteltävissä.
- Vuorojärjestelyksi voi valita kaksivuoron (aamu ja ilta), kolmivuoron (myös yö), viisivuoron (myös viikonloput työpäiviä) tai käyttäjän itse määrittelemän muun järjestelyn.
- Vuorojärjestelyjen tarkat kiertomallit, työpäivät ja mahdolliset oletusasetukset tarkennetaan myöhemmin. Viisivuoron maininta ei vielä määritä vuororyhmien kiertoa.

### Käyttäjät

- Sovellusta käyttävät työvuorosuunnittelija ja työntekijät.
- Työntekijä näkee omat vuoronsa ja voi esittää vuorotoiveita.
- Työntekijän näkymässä esitetään ensin tai ylimpänä omat vuorot, sitten oman osaston vuorot ja tämän jälkeen kaikkien osastojen kaikki vuorot. Näkyvyys noudattaa vuorolistan tilaa: suunnittelutilassa lista ei näy työntekijöille.
- Muut käyttöoikeuksien yksityiskohdat tarkennetaan myöhemmin.

### Vuorokoodit A–R

- Työvuorot määritellään koodeilla A–R ja osoitetaan eri osastoilla työskenteleville henkilöille.
- Jokaisella käytössä olevalla koodilla on oma merkitys, joka voidaan määritellä järjestelmässä.
- Esimerkkejä: A = aamuvuoro klo 7–15, B = iltavuoro klo 14–22, C = yövuoro klo 22–7 ja D = vapaapäivä. Nämä ovat esimerkkejä, eivät kiinteitä koodimäärityksiä.
- Yön yli jatkuvat vuorot ovat mahdollisia.
- Työvuorolistassa näkyy käytettyjen koodien selite.
- Vuorokoodit ovat työympäristökohtaisia. Kullakin koodilla on vain yksi merkitys työympäristössä, joten esimerkiksi A tarkoittaa samaa kaikilla sen osastoilla.
- Myöhempien koodimuutosten vaikutus jo laadittuihin listoihin tarkennetaan myöhemmin.

### Osastot ja työntekijät

- Käyttäjä voi lisätä työympäristöön haluamansa määrän osastoja ja osastoille työntekijöitä. Kiinteää määrärajaa ei ole vaatimuksena määritelty; suorituskyvyn tavoitemittakaava tarkennetaan myöhemmin.
- Osastolle annetaan nimi, kuvaus ja vuorokohtaiset henkilöstötavoitteet.
- Vuorojärjestely määritellään osastokohtaisesti: samassa työympäristössä voi olla esimerkiksi sekä kaksi- että kolmivuorossa toimivia osastoja.
- Esimerkki: tehdasympäristön kokoonpano-osasto toimii kolmivuorossa, jokaisen vuoron tavoite on 15 työntekijää ja kuvaus on laitteiden kasaus ja kokoonpano.
- Esimerkki: saman ympäristön maalausosasto toimii kaksivuorossa, aamuvuoron tavoite on 6 ja iltavuoron 3 työntekijää ja kuvaus on laitteiden maalaus.
- Ensimmäisessä versiossa jokainen työntekijä voi työskennellä jokaisella osastolla ja missä tahansa vuorossa. Osasto- tai vuorokohtaisia työntekijärajoituksia ei vielä lisätä.
- Ensimmäisessä versiossa ei huomioida osaamisvaatimuksia.
- Työntekijällä on kotiosasto, jota käytetään vuoroa suunniteltaessa oletusosastona. Kotiosasto ei rajoita työskentelyä muilla osastoilla.

### Työntekijöiden vuorotoiveet

- Työntekijä voi toivoa tiettyä vuoroa ja vapaapäiviä.
- Suunnittelija saa poiketa toiveista, jos vuorojen suunnittelu ei onnistu niiden puitteissa.
- Käsittelemättömät toiveet eivät ole ehdottomia työskentelyesteitä. Hyväksytyn vapaan vaikutus työvuoroon lisäämiseen kuvataan poissaolojen kohdalla, mukaan lukien yön yli jatkuvien vuorojen poikkeus.
- Työntekijä voi ehdottaa muutoksia myös valmiiseen listaan. Suunnittelijan on hyväksyttävä tai hylättävä jokainen muutosehdotus. Ehdotettu muutos näkyy valmiissa listassa vasta hyväksymisen jälkeen; hylätty ehdotus ei muuta listaa.

### Päiväkohtainen vuororaja ja päällekkäisyydet

- Pääsääntö on yksi työvuoro työntekijää ja päivää kohden. Eri osastojen päällekkäiset varaukset ovat alla kuvattu hyväksytty poikkeus tähän sääntöön.
- Saman työntekijän päällekkäiset varaukset eri osastoilla aiheuttavat suunnittelijalle huomautuksen, eivät varoitusta. Huomautus ei koske eri työntekijöiden samanaikaisia vuoroja eri osastoilla.
- Saman työntekijän päällekkäiset varaukset eri osastoille saa tallentaa huomautuksesta huolimatta, myös samalle päivälle. Tämä on poikkeus yhden työvuoron päiväkohtaiseen sääntöön.
- Eri osastoille päällekkäin varattu työntekijä lasketaan kummankin osaston vuoron henkilöstömäärään. Päällekkäisyydestä annettava huomautus säilyy.

### Yön yli jatkuvan vuoron kohdistus ja esittäminen

- Vuoro merkitään sen päivän kohdalle, jolle kertyy enemmän vuoron työtunteja.
- Jos työtunteja kertyy molemmille päiville yhtä paljon, vuoro merkitään myöhemmälle eli päättymispäivälle.
- Esimerkki: sunnuntai klo 22 – maanantai klo 06 merkitään maanantaille (sunnuntaille 2 tuntia ja maanantaille 6 tuntia).
- Esimerkki: torstai klo 21 – perjantai klo 03 merkitään perjantaille (molemmille päiville 3 tuntia).
- Listasta on käytävä selkeästi ilmi vuoron todellinen alkamispäivä ja -aika, vaikka vuoro esitetään seuraavan päivän kohdalla. Esimerkiksi maanantain solussa voidaan näyttää ”C · su 22 – ma 06”. Esitystapa on ehdotus; tieto edellisen päivän puolella alkamisesta on vaatimus.
- Vuoron todelliset alkamis- ja päättymispäivämäärät sekä kellonajat säilytetään erillään listan kohdistuspäivästä.
- Vuorolle käytetään sen kohdistuspäivän henkilöstötavoitetta. Esimerkiksi su klo 22 – ma klo 06 käyttää maanantain yövuoron tavoitetta.
- Kohdistuspäivän soveltaminen yhden vuoron sääntöön ja suunnittelujaksojen rajoihin tarkennetaan vielä. Hyväksytyn vapaan vaikutus kuvataan poissaolojen kohdalla.

### Poissaolot

- Poissaolot kuuluvat ensimmäiseen versioon.
- Työntekijä ilmoittaa toivomansa vapaat ja lomat. Suunnittelija hyväksyy tai hylkää toiveen.
- Työntekijä ilmoittaa sairauspoissaolonsa. Suunnittelija kuittaa ilmoituksen, mutta ei voi hylätä sairauspoissaoloa.
- Sairauspoissaolon kuittaus on erillinen käsittelytapa hyväksyttävistä tai hylättävistä muutosehdotuksista.
- Hyväksytty vapaapäivä, hyväksytty loma ja kuitattu sairauspoissaolo estävät lähtökohtaisesti työntekijän lisäämisen työvuoroon poissaolon ajalle. Hyväksytty loma käsitellään samoin kuin hyväksytty vapaapäivä. Hyväksytyn vapaan kohdalla sovelletaan alla kuvattua yön yli jatkuvan vuoron poikkeusta.
- Hyväksytty perjantain vapaapäivä ei estä torstaina klo 18 alkavan ja perjantaina klo 02 päättyvän vuoron lisäämistä, koska vuorosta alle puolet on perjantain puolella. Jos puolet tai enemmän vuoron työtunneista sijoittuu hyväksytylle vapaapäivälle, vuoron lisääminen estetään. Sama sääntö koskee hyväksyttyä lomaa.
- Esimerkki: to klo 21 – pe klo 03 estetään, kun perjantai on hyväksytty vapaa, koska tasan puolet vuoron työtunneista osuu vapaapäivälle.
- Sairauspoissaoloon ei sovelleta vapaan tuntiosuuden mukaista poikkeusta. Sairauspoissaolon jälkeen aikaisin sallittu työvuoron todellinen aloitusaika on viimeistä sairauspoissaolopäivää seuraavana päivänä klo 06. Myöhemmin alkava vuoro on mahdollinen; vuoron ei tarvitse alkaa täsmälleen klo 06.
- Esimerkki: kuitattu sairauspoissaolo maanantaista keskiviikkoon sallii seuraavan vuoron aikaisintaan torstaina klo 06. Keskiviikkona klo 22 tai torstaina klo 05 alkavaa vuoroa ei saa lisätä, vaikka vuoro merkittäisiin torstaille. Torstaina klo 06 alkavan vuoron saa lisätä muiden sääntöjen puitteissa.
- Poissaoleva työntekijä poistetaan vuoron henkilöstömäärästä myös silloin, kun hänelle on aiemmin merkitty vuoro. Poissaolon takia peruuntuneen vuoron alkuperäiset tiedot säilytetään taustalla, jotta suunnittelija näkee, mistä vuorosta työntekijä jäi pois. Alkuperäisten tietojen säilytys ei palauta työntekijää vuoron henkilöstömäärään.
- Sairauspoissaolo näkyy vuorolistalla vasta suunnittelijan kuittauksen jälkeen.
- Sairauspoissaolon kaikki vaikutukset alkavat vasta suunnittelijan kuittauksesta: näkyminen vuorolistalla, työvuoroon lisäämisen esto ja työntekijän poistaminen vuoron henkilöstömäärästä. Pelkkä kuittaamaton ilmoitus ei vielä aiheuta näitä vaikutuksia.
- Työntekijöille poissaolo näytetään vain ”poissa”-merkinnällä. Poissaolon syy ei näy työntekijöiden vuorolistanäkymissä; suunnittelija näkee syyn.

### Henkilöstötavoitteet ja vajausilmoitukset

- Henkilöstötarve perustuu käyttäjän antamiin tietoihin.
- Käyttäjä voi määrittää henkilöstötavoitteet osastolle ja/tai vuorolle sekä huomautus- ja varoitusrajan.
- Tietyn vuoron henkilöstötavoite voi vaihdella viikonpäivittäin. Lisäksi yksittäiselle päivämäärälle voidaan määrittää poikkeava tavoite.
- Suunnittelija valitsee asetuksista rajojen ilmaisutavaksi henkilömäärän (oletus) tai prosentin. Molemmissa rajoissa käytetään samaa tapaa kerrallaan.
- Prosenttitavassa vajeen raja lasketaan vuoron kyseisen päivän henkilöstötavoitteesta ja pyöristetään ylöspäin kokonaiseen työntekijään.
- Esimerkki: tavoite 10 työntekijää, huomautus 15 % ja varoitus 30 %. Huomautuksen vajeraja on ceil(10 × 0,15) = 2 työntekijää ja varoituksen vajeraja ceil(10 × 0,30) = 3 työntekijää. Huomautus alkaa kahden ja varoitus kolmen työntekijän vajeesta.
- Vakavampi henkilöstövajaus näytetään selkeänä varoituksena, esimerkiksi punaisena huutomerkkinä.
- Henkilöstövajaus ei estä vuorojen suunnittelua eikä listan julkaisemista, vaikka vajaus olisi suuri. Huomautusten ja varoitusten pitää näkyä selkeästi vuorolistassa myös julkaisemisen jälkeen.
- Henkilömäärätavan rajat tarkoittavat puuttuvien työntekijöiden määrää. Ilmoitus alkaa rajan saavuttamisesta: esimerkiksi huomautus vähintään kahden ja varoitus vähintään neljän työntekijän vajeesta.
- Henkilöstötavoitteiden etusijajärjestys on yksittäisen päivämäärän poikkeus, viikonpäivän tavoite ja vuoron perustavoite. Ensimmäinen määritelty arvo tässä järjestyksessä määrää sovellettavan tavoitteen.
- Osaston ja vuoron ilmoitusrajojen keskinäinen soveltaminen tarkennetaan vielä.

### Suunnittelujakso

- Työvuoroja suunnitellaan oletuksena kolmen viikon jaksoissa.
- Suunnittelujakson pituudeksi voi valita 1–12 viikkoa.
- Tämä korvaa README:n aiemman kiinteän 21 päivän suunnittelujakson.

### Tuntitavoitteet ja työaikarajojen huomautukset

- Työntekijälle määritellään henkilökohtainen viikkotuntitavoite. Oletus on 37,5 tuntia viikossa, ja suunnittelija voi muuttaa tavoitetta.
- Suunnittelujakson tavoitetunnit lasketaan viikkotuntitavoite × jakson viikkomäärä. Esimerkiksi 37,5 h × 3 = 112,5 h.
- Suunnittelujakson tuntinäkymässä näytetään erikseen suunnitellut työtunnit, poissaolojen hyvitystunnit, niiden yhteissumma, tavoitetunnit ja erotus.
- Työntekijän päällekkäiset työtunnit lasketaan vain kerran, vaikka hänellä olisi varaus usealle osastolle. Henkilöstölaskennassa työntekijä lasketaan silti sovitusti kummallekin osastolle.
- Lomista ja sairauspoissaoloista hyvitetään alkuperäisen vuoron työtunnit tavoitteen täyttymiseen. Jos vuoroa ei ole vielä suunniteltu, päiväkohtainen hyvitys on työntekijän viikkotuntitavoite jaettuna viidellä (oletuksella 37,5 h / 5 = 7,5 h).
- Hyvitystä kertyy vain työpäiviltä. Ennen vuorojen suunnittelua työpäiviksi katsotaan maanantai–perjantai. Vapaapäivistä ei hyvitetä tunteja.
- Vuorokoodille voidaan määrittää palkaton tauko, joka vähennetään vuoron alku- ja loppuajan välisestä kestosta työtunteja laskettaessa.
- Suunnittelija voi määrittää työympäristökohtaiset vuorojen välisen lepoajan ja peräkkäisten työpäivien rajat. Rajojen rikkomisesta näytetään huomautukset.
- Nämä ominaisuudet kuuluvat ensimmäiseen versioon.
- Tarkistukset suunnittelujaksojen välillä sekä tauon sijoittumisen vaikutus yön yli jatkuvan vuoron tuntijakoon tarkennetaan vielä. Lepoajan ja peräkkäisten työpäivien rajojen oletusarvoja ei ole sovittu.

### Sovelluksen sisäiset ilmoitukset

- Ensimmäisessä versiossa riittävät sovelluksen sisäiset ilmoitukset.
- Suunnittelijalle ilmoitetaan uusista vuoro-, vapaa- ja lomatoiveista, muutosehdotuksista sekä kuitattavista sairausilmoituksista.
- Työntekijälle ilmoitetaan hänen toiveitaan ja muutosehdotuksiaan koskevista päätöksistä sekä häntä koskevista valmiin listan muutoksista.
- Ilmoitusten esitystapa ja lukemisen tai käsittelyn kuittaukset tarkennetaan myöhemmin.

### Vuorolistan tilat ja näkyvyys

| Tila | Näkyvyys ja käyttötarkoitus |
| --- | --- |
| Suunnittelu | Suunnittelija työstää listaa. Työntekijät eivät näe sitä. |
| Luonnos | Lista on työntekijöiden nähtävissä. Työntekijät voivat ehdottaa vuorojen vaihtoa ja vapaapäiviä. |
| Valmis | Vuorolista on valmis käyttöön ja työntekijöiden nähtävissä. |

- Suunnittelija voi muokata myös valmista listaa.
- Työntekijän valmiiseen listaan ehdottamat muutokset edellyttävät suunnittelijan hyväksyntää ennen kuin ne tulevat listaan.
- Tilojen vaihtamisen oikeudet ja mahdollisuus palauttaa lista aiempaan tilaan sovitaan myöhemmin. Valmiin listan muutoksista ilmoitetaan sovelluksen sisällä.

### Ensimmäinen versio ja jatkokehitys

- Ensimmäinen versio helpottaa käsin suunnittelua.
- Automaattinen vuorojen muodostaminen lisätään myöhemmin; se ei kuulu ensimmäiseen versioon.
- Automaation toteutustapa ja mahdollinen tekoälyn käyttö ratkaistaan myöhemmin.
- Osaamisvaatimukset sekä työntekijöiden osasto- ja vuorokohtaiset työskentelyrajoitukset ovat mahdollisia jatkokehityskohteita, jos projektin aikataulu sallii. Ne eivät kuulu ensimmäisen version vaatimuksiin.
- Vapaat, lomat ja sairauspoissaolot käsittelyineen kuuluvat ensimmäiseen versioon.

### Teknologiat

- React, C#/.NET, Dapper ja SQLite on vahvistettu teknologiavalinnoiksi.

## Ensimmäisen testiversion toteutus

Käyttäjä on antanut luvan ensimmäisen testiversion toteutukseen suunnitelman mukaisesti. Alla oleva vaiheistus määrittää ensimmäisen testattavan osakokonaisuuden; se ei poista seuraavan vaiheen ominaisuuksia sovitusta ensimmäisen version kokonaislaajuudesta.

1. Ensimmäinen testattava kokonaisuus: työympäristön, osastojen, työntekijöiden, kotiosastojen ja vuorokoodien asetukset; 1–12 viikon listan käsin muokkaus, tallennus ja uudelleen avaaminen; henkilöstötavoitteet, vajausilmoitukset, yövuorojen esitys sekä tuntiyhteenveto työvuoroista.
2. Täydennetään työntekijän näkymät, listan tilat, toiveet ja muutosehdotusten hyväksyminen, poissaolot ja tuntihyvitykset, sisäiset ilmoitukset sekä lepoaika- ja työpäivärajat. Nämä säilyvät ensimmäisen version vaatimuksina.
3. Käyttäjä kokeilee kokonaisuutta, ja työnkulkuja sekä käyttöliittymää korjataan palautteen perusteella. Automaattinen suunnittelu ja muut sovitut jatkokehityskohteet tulevat myöhemmin.

Ensimmäisen testattavan kokonaisuuden tarkistukset: käyttäjä voi luoda esimerkin kokoonpano- ja maalausosastot, laatia ja avata tallennetun listan, nähdä vuorokohtaiset henkilöstömäärät ja vajausilmoitukset sekä tarkistaa yövuoron kohdistuksen ja päällekkäisten tuntien laskemisen vain kerran.

Nykyinen koodi tarkistettiin: pohjana olivat Next.js/React ja .NET 10 ilman sovellustoimintoja. Ensimmäinen testattava osakokonaisuus on toteutettu. Tarkat käynnistys- ja kokeiluohjeet löytyvät README.md-tiedostosta.

### Testiversion toteutusvalinnat ja oletukset

Nämä ovat toteutuksessa tehtyjä ratkaisuja, eivät käyttäjän erikseen hyväksymiä uusia vaatimuksia. Niitä voidaan muuttaa testipalautteen perusteella.

- Sovellus on paikallinen yhden suunnittelijan työtila ilman kirjautumista. Next.js välittää kutsut .NET-rajapinnalle, joka validoi ja laskee tiedot.
- SQLiteen tallennetaan Dapperilla koko työtila yhtenä JSON-kokonaisuutena, mukana listat ja perustiedot. Versiotarkistus estää eri ikkunoiden vanhentuneiden tallennusten tekemän ylikirjoituksen.
- Tallennus on käyttäjän käynnistämä. Tallentamattomista muutoksista ilmoitetaan ja sivulta poistuttaessa pyydetään selaimen vahvistus.
- Vuorokoodin kellonajat, tauko ja vapaa/työ-tyyppi kopioidaan vuoromerkinnälle. Koodimuutokset koskevat uusia vuoroja ja vanhat merkinnät säilyttävät aikansa.
- Yhden vuoron päiväkohtainen raja käyttää vuoron kohdistuspäivää. Poikkeuksena eri osastojen ajallisesti päällekkäiset työvaraukset sallitaan. Saman osaston tuplavaraus tai kaksi erillistä saman päivän työvuoroa estetään. Vapaakoodi ei ole hyväksytty poissaolohakemus.
- Suunnittelujakson sisältö määräytyy kohdistuspäivästä: vuoron todellinen alku tai loppu voi ulottua jakson ulkopuolelle. Päiväkohtainen vuororaja tarkistetaan myös eri tallennettujen listojen välillä.
- Työntekijän tunnit lasketaan päällekkäisten aikavälien yhdisteestä. Palkaton tauko jaetaan laskennassa tasaisesti vuoron ajalle; päällekkäisissä varauksissa käytetään kulloinkin suurinta palkallista osuutta. Tulos pyöristetään kahteen desimaaliin.
- Tauon oletetaan jakautuvan suhteellisesti myös yön yli jatkuvan vuoron päiville, joten kohdistuspäivä määräytyy alku- ja loppuaikojen perusteella. Tauon tarkkaa alkua ja loppua ei tässä vaiheessa määritellä.
- Henkilöstötavoitteen etusija on sovitusti päivämäärä, viikonpäivä, perustavoite. Viikonpäivä- ja perustavoitteet koskevat osaston valittuja työpäiviä; päivämääräpoikkeus voi avata myös muun päivän. Tavoite määritellään vuorokoodille.
- Ilmoitusrajat periytyvät henkilöstötavoiteriviltä osastolle ja edelleen ympäristön oletuksiin. Varoitus syrjäyttää huomautuksen. Oletuksena huomautusraja on 2 ja varoitusraja 4 puuttuvaa henkilöä. Molempien tapa vaihdetaan ympäristön asetuksista kerralla.
- Vuorojärjestely tallennetaan osaston kuvaukseksi. Suunnittelija määrittelee käytettävien vuorojen tavoitteet ja työpäivät erikseen; nimi ei luo automaattista vuorokiertoa.
- Esimerkkitiedot lisätään vain käyttäjän painikkeesta. Niissä on suunnittelukeskustelun kaksi osastoa ja kuusi kuvitteellista työntekijää, joten esimerkki sisältää tarkoituksellisia henkilöstövajeita.
- Poissaolojen hyvityssarake näyttää tässä osakokonaisuudessa nollaa. Poissaolot ja niiden hyvitykset, työntekijätoiminnot, ilmoitukset sekä lepoaika- ja työpäivärajat lisätään seuraavassa vaiheessa.

### Tarkistukset

- Laskentasäännöt: 26 automaattista tarkistusta.
- Käyttöliittymän päivämäärä- ja vuoromerkintäapuohjelmat: 5 testiä.
- HTTP-rajapinta: tallennus, validointi, rinnakkaistallennuksen esto ja SQLite-tietojen säilyminen palvelimen uudelleenkäynnistyksessä (10 tarkistusta erillisessä testitietokannassa).
- Next.js-tuotantokäännös ja TypeScript-tarkistus.
- Selaimen visuaalinen tarkastus jäi tekemättä: selaintyökalu palautti yhteysvirheen ja Windowsin selaimen ohjaus pysähtyi puuttuvaan URL-käytäntöjen tukeen. Käyttöliittymä vaatii käyttäjän kokeilun ja visuaalisen palautteen.

## README.md-tiedoston muut lähtötiedot, jotka vielä vahvistetaan

Seuraavat asiat on kuvattu projektin olemassa olevassa README.md-tiedostossa. Niiden ajantasaisuutta ei ole vielä vahvistettu tässä suunnittelukeskustelussa. Ne eivät ole kuvaus toteutuksen nykytilasta.

- Listan muokkaus, tallennus ja aiemman listan käyttö seuraavan pohjana.

## Seuraavat avoimet kysymykset

1. Miten työvuoro, joka alkaa ennen sairauspoissaolon ensimmäistä päivää mutta jatkuu sen puolelle, käsitellään? Ehdotus: todellinen ajallinen päällekkäisyys estää vuoron riippumatta kohdistuspäivästä.
2. Sovelletaanko yhden vuoron päiväkohtaista sääntöä vuoron kohdistuspäivään? Miten suunnittelujakson rajan ylittävät vuorot näytetään?
3. Miten palkattoman tauon sijainti huomioidaan yön yli jatkuvan vuoron työtuntien jakautumisessa eri päiville?
4. Miten varmistetaan, että päällekkäisistä osastovarauksista syntyy poissaolotilanteessa vain yksi hyvitys samalle ajalle?
5. Miten osaston ja vuoron ilmoitusrajat yhdistetään? Miten sisäiset ilmoitukset ja käsittelyä odottavat sairausilmoitukset esitetään?

## Myöhemmin tarkennettavat asiat

- Vuorojärjestelyjen tarkat kiertomallit, osastojen väliset siirtymät ja suorituskyvyn tavoitemittakaava.
- Työaikaa koskevat säännöt, niiden lähteet ja pakollisten sääntöjen erottaminen toiveista.
- Tuntien laskennan yksityiskohdat ja työaikarajojen oletusarvot.
- Suunnittelun vaiheet, listan hyväksyminen ja muutokset julkaisemisen jälkeen.
- Käyttöympäristö, käyttöoikeudet, henkilötiedot ja tietojen säilytys.
- Tuonti, vienti, tulostaminen ja mahdolliset integraatiot.
- Ensimmäisen version rajaus ja hyväksymiskriteerit.
