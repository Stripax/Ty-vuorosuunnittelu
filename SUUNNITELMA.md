# Työvuorosuunnittelusovelluksen suunnitelma

Päivitetty: 4.12.2026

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
  - Kaupat ja vähittäismyynti.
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
- Vuorokoodin kirjaimen voi vaihtaa käyttämättömään A–R-koodiin. Vaihto päivitetään myös kaikkien tallennettujen listojen vuoromerkintöihin, henkilöstötavoitteisiin ja osastojen sallittuihin koodeihin. Vuoromerkintöjen kellonajat ja tauot säilyvät ennallaan.
- Vuorokoodin molemmat oletusajat voidaan jättää tyhjiksi. Tällöin alku- ja loppuaika syötetään vuoroa työntekijälle lisättäessä. Vain yhden oletusajan tyhjentäminen ei ole sallittua. Varsinaisella työvuorolla on aina molemmat ajat.
- Manuaalisiin vuoroihin sovelletaan samoja yövuorojen kohdistus-, päällekkäisyys-, tauko- ja tuntilaskentasääntöjä kuin muihin työvuoroihin.

### Osastot ja työntekijät

- Käyttäjä voi lisätä työympäristöön haluamansa määrän osastoja ja osastoille työntekijöitä. Kiinteää määrärajaa ei ole vaatimuksena määritelty; suorituskyvyn tavoitemittakaava tarkennetaan myöhemmin.
- Osastolle annetaan nimi, kuvaus ja vuorokohtaiset henkilöstötavoitteet.
- Vuorojärjestely määritellään osastokohtaisesti: samassa työympäristössä voi olla esimerkiksi sekä kaksi- että kolmivuorossa toimivia osastoja.
- Esimerkki: tehdasympäristön kokoonpano-osasto toimii kolmivuorossa, jokaisen vuoron tavoite on 15 työntekijää ja kuvaus on laitteiden kasaus ja kokoonpano.
- Esimerkki: saman ympäristön maalausosasto toimii kaksivuorossa, aamuvuoron tavoite on 6 ja iltavuoron 3 työntekijää ja kuvaus on laitteiden maalaus.
- Jokainen työntekijä voi työskennellä jokaisella osastolla sen sallimissa vuorokoodeissa. Työntekijäkohtaisia osasto- tai vuororajoituksia ei vielä lisätä.
- Ensimmäisessä versiossa ei huomioida osaamisvaatimuksia.
- Työntekijällä on kotiosasto, jota käytetään vuoroa suunniteltaessa oletusosastona. Kotiosasto ei rajoita työskentelyä muilla osastoilla.
- Työympäristön asetuksissa ylläpidetään osaston vuorojärjestelyvalikon vaihtoehtoja. Muu on aina mukana ja avaa käsin kirjoitettavan nimen. Vaihtoehdot ovat kuvaavia nimiä eivätkä ohjaa työpäiviä, vuorokoodeja tai automaattista vuorokiertoa. Aiemmat osastojen nimet säilyvät, vaikka valikon vaihtoehtoja muutettaisiin.
- Asetuksissa määritellään osastolle kaikki vuorokoodit tai vain valitut vuorokoodit. Rajaus koskee uusia lisäyksiä; aiemmat vuorot ja henkilöstötavoitteet säilyvät. Tyhjä valikoima estää uudet vuoronlisäykset. Vanhoilla osastoilla kaikki koodit ovat oletuksena sallittuja.

### Työntekijöiden vuorotoiveet

- Työntekijä voi toivoa tiettyä vuoroa ja vapaapäiviä.
- Suunnittelija saa poiketa toiveista, jos vuorojen suunnittelu ei onnistu niiden puitteissa.
- Käsittelemättömät toiveet eivät ole ehdottomia työskentelyesteitä. Hyväksytyn vapaan vaikutus työvuoroon lisäämiseen kuvataan poissaolojen kohdalla, mukaan lukien yön yli jatkuvien vuorojen poikkeus.
- Työntekijä voi ehdottaa muutoksia myös valmiiseen listaan. Suunnittelijan on hyväksyttävä tai hylättävä jokainen muutosehdotus. Ehdotettu muutos näkyy valmiissa listassa vasta hyväksymisen jälkeen; hylätty ehdotus ei muuta listaa.

### Vuorojen lisäämisen käyttökokemus

- Vuoronlisäysikkuna muistaa työntekijäkohtaisesti viimeksi onnistuneesti lisätyn vuoron koodin ja osaston sekä viimeksi annetut manuaaliset kellonajat. Valinnat säilyvät myös sivun uudelleenavaamisen jälkeen. Toteutuksessa muisti tallennetaan selaimen paikalliseen tallennukseen. Kiinteäaikaisen vuoron lisääminen ei tyhjennä aiemmin muistettuja manuaalisia aikoja.
- Muistetut valinnat ohittavat oletukset ja osastosuodattimen valinnan. Jos muistettua koodia tai osastoa ei enää ole tai koodi ei ole osastolle sallittu, käytetään kelvollista oletusta. Osaston vaihtaminen päivittää vuorokoodivalikon heti. Koodikirjaimen vaihto päivittää saman selaimen muistivalinnat.
- Peruuttaminen tai epäonnistunut vuoronlisäys ei päivitä muistia.
- Vuorotaulukon plusmerkki näytetään vain tyhjässä solussa. Varatun solun vuoroa voi muokata klikkaamalla solua, mutta plusmerkkiä ei näytetä edes hiiren ollessa solun tai vuoron päällä.

### Vuorotaulukon rivijärjestys

- Järjestysperusteeksi voi valita työntekijän nimen, kotiosaston tai erikseen valitun päivän vuorokoodit.
- Järjestä rivit -valikossa Oletusjärjestys palauttaa työntekijöiden alkuperäisen lisäysjärjestyksen. Nimen, kotiosaston tai vuorokoodin valinta aktivoi järjestämisen heti, ilman erillistä suuntavalintaa. Oletusjärjestyksestä siirryttäessä käytetään nousevaa järjestystä.
- Aktiivisen järjestämisen suunnaksi voi valita nousevan tai laskevan. Suuntavalinta ei ole käytössä oletusjärjestyksessä. Tasatuloksissa alkuperäinen järjestys säilyy.
- Nimissä käytetään suomenkielistä aakkosjärjestystä. Jos valittuna päivänä on useita koodeja, ne yhdistetään aakkosjärjestyksessä vertailua varten. Tyhjät päivät sijoittuvat viimeisiksi sekä nousevassa että laskevassa järjestyksessä.
- Järjestäminen muuttaa vain rivien esitystä; vuoromerkinnät tai tallennettu työntekijäjärjestys eivät muutu. Järjestysvalinta palautuu oletukseen sivun uudelleenavaamisessa.
- Korjaus käyttäjäpalautteen perusteella: aiempi kahden valitsimen yhdistelmä jätti Oletusjärjestys-suunnan voimaan järjestysperustetta vaihdettaessa. Selainkokeilussa varmistettiin nyt myös järjestäminen pelkällä järjestysperusteen valinnalla, molemmat suunnat, päivävalinta ja alkuperäisen järjestyksen palautus.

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
- Ilmoitukset näytetään omassa luettelossa lukemattomien määrän kanssa. Käyttäjä voi merkitä ilmoituksen luetuksi. Pyyntöjen käsittelyjonossa on odottavien suodatin ja koko historia.

### Vuorolistan tilat ja näkyvyys

| Tila | Näkyvyys ja käyttötarkoitus |
| --- | --- |
| Suunnittelu | Suunnittelija työstää listaa. Työntekijät eivät näe sitä. |
| Luonnos | Lista on työntekijöiden nähtävissä. Työntekijät voivat ehdottaa vuorojen vaihtoa ja vapaapäiviä. |
| Valmis | Vuorolista on valmis käyttöön ja työntekijöiden nähtävissä. |

- Suunnittelija voi muokata myös valmista listaa.
- Valmis-tila säilyy listaa muokattaessa. Muokkaukset näkyvät tallentamattomina muutoksina, kunnes ne tallennetaan.
- Testiversiossa on tilat Keskeneräinen (suunnittelu), Luonnos ja Valmis. Uusi lista on keskeneräinen. Julkaise luonnos ja Merkitse valmiiksi tallentavat samalla muutokset.
- Merkitse valmiiksi -painike tallentaa samalla työtilan muutokset ja valitun listan tilan. Palauta keskeneräiseksi -painike palauttaa listan tilan ja tallentaa muutokset.
- Työntekijän valmiiseen listaan ehdottamat muutokset edellyttävät suunnittelijan hyväksyntää ennen kuin ne tulevat listaan.
- Suunnittelija julkaisee listan luonnoksena tai valmiina ja voi palauttaa julkaistun listan keskeneräiseksi. Julkaisemisesta ja omien julkaistujen vuorojen muutoksista tulee sisäinen ilmoitus.

### Tallennettujen listojen avaaminen ja tallennuksen tilateksti

- Avaa tallennetut -painike avaa valintaikkunan, jossa listataan tietokantaan tallennettujen vuorolistojen nimet, ajanjaksot ja Keskeneräinen/Valmis-merkinnät. Lista avataan valitsemalla se. Kyseessä ovat erilliset listat, eivät saman listan tallennushistorian versiot.
- Jos työtilassa on tallentamattomia muutoksia, listan avaamiseen tarjotaan Tallenna ja avaa, Hylkää muutokset ja avaa sekä Peruuta. Toiminto koskee koko työtilaa, myös perustietojen muutoksia.
- Tallennuksen tilateksti näytetään myös tallentamattomien muutosten aikana. Tallennuksen aikana näytetään Tallennetaan… ja onnistumisen jälkeen tallennuksen vahvistus.
- Käyttäjä antoi luvan poistaa vanhat testivuorot tarvittaessa. Poistamista ei tarvittu: vanhat listat saavat puuttuvan tilan oletusarvoksi Keskeneräinen. Varsinaisen sovelluksen testitietoja tai perustietoja ei poistettu.

### Ensimmäinen versio ja jatkokehitys

- Ensimmäinen versio helpottaa käsin suunnittelua.
- Alkuperäistä rajausta laajennettiin 4.12.2026: viikoittaiseen vuorokiertoon perustuva automaattisuunnittelu kuuluu nyt toteutukseen.
- Automaattisuunnittelu toteutetaan palvelimen sääntöpohjaisena ehdotuksena ilman ulkoista tekoälypalvelua.
- Osaamisvaatimukset sekä työntekijöiden osasto- ja vuorokohtaiset työskentelyrajoitukset ovat mahdollisia jatkokehityskohteita, jos projektin aikataulu sallii. Ne eivät kuulu ensimmäisen version vaatimuksiin.
- Vapaat, lomat ja sairauspoissaolot käsittelyineen kuuluvat ensimmäiseen versioon.

### Teknologiat

- React, C#/.NET, Dapper ja SQLite on vahvistettu teknologiavalinnoiksi.

## Ensimmäisen testiversion toteutus

Käyttäjä on antanut luvan ensimmäisen testiversion toteutukseen suunnitelman mukaisesti. Alla oleva vaiheistus määrittää ensimmäisen testattavan osakokonaisuuden; se ei poista seuraavan vaiheen ominaisuuksia sovitusta ensimmäisen version kokonaislaajuudesta.

1. Ensimmäinen testattava kokonaisuus: työympäristön, osastojen, työntekijöiden, kotiosastojen ja vuorokoodien asetukset; 1–12 viikon listan käsin muokkaus, tallennus ja uudelleen avaaminen; henkilöstötavoitteet, vajausilmoitukset, yövuorojen esitys sekä tuntiyhteenveto työvuoroista.
2. Täydennetään työntekijän näkymät, listan tilat, toiveet ja muutosehdotusten hyväksyminen, poissaolot ja tuntihyvitykset, sisäiset ilmoitukset sekä lepoaika- ja työpäivärajat. Nämä säilyvät ensimmäisen version vaatimuksina.
3. Käyttäjä kokeilee kokonaisuutta, ja työnkulkuja sekä käyttöliittymää korjataan palautteen perusteella. Automaattinen suunnittelu on lisätty tämän jälkeen käyttäjän hyväksymällä laajennuksella; muut jatkokehityskohteet säilyvät.

Ensimmäisen testattavan kokonaisuuden tarkistukset: käyttäjä voi luoda esimerkin kokoonpano- ja maalausosastot, laatia ja avata tallennetun listan, nähdä vuorokohtaiset henkilöstömäärät ja vajausilmoitukset sekä tarkistaa yövuoron kohdistuksen ja päällekkäisten tuntien laskemisen vain kerran.

Nykyinen koodi tarkistettiin: pohjana olivat Next.js/React ja .NET 10 ilman sovellustoimintoja. Ensimmäinen testattava osakokonaisuus on toteutettu. Tarkat käynnistys- ja kokeiluohjeet löytyvät README.md-tiedostosta.

### Testiversion toteutusvalinnat ja oletukset

Nämä ovat toteutuksessa tehtyjä ratkaisuja, eivät käyttäjän erikseen hyväksymiä uusia vaatimuksia. Niitä voidaan muuttaa testipalautteen perusteella.

- Sovellus on paikallinen testityötila ilman kirjautumista. Roolin ja työntekijän valitsimet ovat testaamista varten, eivät käyttöoikeussuojaus. Next.js välittää kutsut .NET-rajapinnalle, joka validoi ja laskee tiedot.
- SQLiteen tallennetaan Dapperilla koko työtila yhtenä JSON-kokonaisuutena, mukana listat ja perustiedot. Versiotarkistus estää eri ikkunoiden vanhentuneiden tallennusten tekemän ylikirjoituksen.
- Tallennus on käyttäjän käynnistämä. Tallentamattomista muutoksista ilmoitetaan ja sivulta poistuttaessa pyydetään selaimen vahvistus.
- Vuorokoodin kellonajat, tauko ja vapaa/työ-tyyppi kopioidaan vuoromerkinnälle. Oletusaikojen muutokset koskevat uusia vuoroja ja vanhat merkinnät säilyttävät aikansa. Koodikirjaimen vaihto päivittää myös vanhojen merkintöjen kirjaimen, kuten yllä on sovittu.
- Yhden vuoron päiväkohtainen raja käyttää vuoron kohdistuspäivää. Poikkeuksena eri osastojen ajallisesti päällekkäiset työvaraukset sallitaan. Saman osaston tuplavaraus tai kaksi erillistä saman päivän työvuoroa estetään. Vapaakoodi ei ole hyväksytty poissaolohakemus.
- Suunnittelujakson sisältö määräytyy kohdistuspäivästä: vuoron todellinen alku tai loppu voi ulottua jakson ulkopuolelle. Päiväkohtainen vuororaja tarkistetaan myös eri tallennettujen listojen välillä.
- Työntekijän tunnit lasketaan päällekkäisten aikavälien yhdisteestä. Palkaton tauko jaetaan laskennassa tasaisesti vuoron ajalle; päällekkäisissä varauksissa käytetään kulloinkin suurinta palkallista osuutta. Tulos pyöristetään kahteen desimaaliin.
- Tauon oletetaan jakautuvan suhteellisesti myös yön yli jatkuvan vuoron päiville, joten kohdistuspäivä määräytyy alku- ja loppuaikojen perusteella. Tauon tarkkaa alkua ja loppua ei tässä vaiheessa määritellä.
- Henkilöstötavoitteen etusija on sovitusti päivämäärä, viikonpäivä, perustavoite. Viikonpäivä- ja perustavoitteet koskevat osaston valittuja työpäiviä; päivämääräpoikkeus voi avata myös muun päivän. Tavoite määritellään vuorokoodille.
- Ilmoitusrajat periytyvät henkilöstötavoiteriviltä osastolle ja edelleen ympäristön oletuksiin. Varoitus syrjäyttää huomautuksen. Oletuksena huomautusraja on 2 ja varoitusraja 4 puuttuvaa henkilöä. Molempien tapa vaihdetaan ympäristön asetuksista kerralla.
- Vuorojärjestely tallennetaan osaston kuvaukseksi. Suunnittelija määrittelee käytettävien vuorojen tavoitteet ja työpäivät erikseen; nimi ei luo automaattista vuorokiertoa.
- Osastorajoituksen palvelinvalidointi vertaa työtilaa aiemmin tallennettuun tilanteeseen. Vanha samana säilynyt vuoro sallitaan. Rajoitusmuutoksen mukana voidaan tallentaa myös aiemman valikoiman aikana lisätyt, vielä tallentamattomat vuorot. Uusien vuorojen käyttöliittymävalinnat rajautuvat heti osaston nykyiseen valikoimaan.
- Esimerkkitiedot lisätään vain käyttäjän painikkeesta. Niissä on suunnittelukeskustelun kaksi osastoa ja kuusi kuvitteellista työntekijää, joten esimerkki sisältää tarkoituksellisia henkilöstövajeita.
- Työntekijätoiminnot, poissaolot, hyvitykset ja ilmoitukset on toteutettu alla kuvatulla tavalla. Lepoajan ja peräkkäisten työpäivien rajat ovat edelleen myöhempi erillinen toteutuskohde.

### Tarkistukset

- Laskentasäännöt, työnkulut, poissaolot, vuoronvaihdot, tilat ja asetusten validointi: 74 automaattista tarkistusta.
- Käyttöliittymän päivämäärä-, vuoromerkintä-, valintamuisti-, koodinvaihto- ja rivijärjestysapuohjelmat: 14 testiä.
- HTTP-rajapinta: tallennus, validointi, rinnakkaistallennuksen esto, tilojen vaihtaminen, vanhojen vuorojen säilyttäminen osastorajoituksissa, manuaaliset ajat ja koodinvaihto sekä tietojen säilyminen palvelimen uudelleenkäynnistyksessä (19 tarkistusta erillisessä testitietokannassa).
- Next.js-tuotantokäännös ja TypeScript-tarkistus.
- Selainkokeilu onnistui 2.12.2026 erillisellä palvelimella ja testitietokannalla. Tarkistettiin tilateksti, listavalitsin, kaksi eri listaa ja tilamerkinnät, valmiiksi merkitseminen ja palautus, valmiin listan muokattavuus, työntekijäkohtaiset vuorovalinnat myös sivun uudelleenavaamisen jälkeen, plusmerkin puuttuminen varatusta solusta sekä uuden työympäristön valinta ja tallennus. Listavalitsimen peruuttaminen, tallennus ennen avaamista ja muutosten hylkääminen kokeiltiin myös.
- Seuraavassa selainkokeilussa testattiin nimen, kotiosaston ja päivän koodien mukainen järjestäminen, molemmat suunnat ja oletusjärjestykseen palauttaminen; koodin A vaihtaminen E:ksi vanhat ajat säilyttäen; molempien oletusaikojen tyhjentäminen; manuaalinen yövuoro ja 30 minuutin tauko; aikojen muistaminen myös uudelleenavauksessa ja erikseen toisella työntekijällä; osaston valikoiman rajaaminen sekä vanhan kielletyn koodin säilyminen; oma vuorojärjestelyvaihtoehto ja Muu-tekstikenttä.

## README.md-tiedoston muut lähtötiedot, jotka vielä vahvistetaan

Seuraavat asiat on kuvattu projektin olemassa olevassa README.md-tiedostossa. Niiden ajantasaisuutta ei ole vielä vahvistettu tässä suunnittelukeskustelussa. Ne eivät ole kuvaus toteutuksen nykytilasta.

- Listan muokkaus, tallennus ja aiemman listan käyttö seuraavan pohjana.

## Seuraavat avoimet kysymykset

1. Ratkaistu tässä vaiheessa: sairauspoissaolon todellinen ajallinen päällekkäisyys estää myös ennen sairausjaksoa alkavan vuoron riippumatta kohdistuspäivästä.
2. Sovelletaanko yhden vuoron päiväkohtaista sääntöä vuoron kohdistuspäivään? Miten suunnittelujakson rajan ylittävät vuorot näytetään?
3. Miten palkattoman tauon sijainti huomioidaan yön yli jatkuvan vuoron työtuntien jakautumisessa eri päiville?
4. Ratkaistu tässä vaiheessa: alkuperäisten vuorojen hyvitys lasketaan aikavälien yhdisteestä palkattomat tauot huomioiden. Samalle päivälle osuvia poissaolohyvityksiä ei summata päällekkäin.
5. Ratkaistu toteutuksessa: vuoron raja ohittaa osaston rajan, joka ohittaa ympäristön oletuksen. Sisäiset ilmoitukset ja kuitattavat sairausilmoitukset näkyvät Pyynnöt ja ilmoitukset -näkymässä.

## Myöhemmin tarkennettavat asiat

- Vuorojärjestelyjen tarkat kiertomallit, osastojen väliset siirtymät ja suorituskyvyn tavoitemittakaava.
- Työaikaa koskevat säännöt, niiden lähteet ja pakollisten sääntöjen erottaminen toiveista.
- Tuntien laskennan yksityiskohdat ja työaikarajojen oletusarvot.
- Suunnittelun vaiheet, listan hyväksyminen ja muutokset julkaisemisen jälkeen.
- Käyttöympäristö, käyttöoikeudet, henkilötiedot ja tietojen säilytys.
- Tuonti, vienti, tulostaminen ja mahdolliset integraatiot.
- Ensimmäisen version rajaus ja hyväksymiskriteerit.

## Hyväksytty työntekijävaihe ja toteutus 2.12.2026

Suunnittelijan Pyynnöt ja ilmoitukset -valikkokohta näyttää numeromerkinnän samalla tyylillä kuin työntekijämäärä. Numero on suunnittelijan käsittelyä odottavien pyyntöjen ja lukemattomien suunnittelijan ilmoitusten summa. Työntekijän suostumusta odottavia vaihtopyyntöjä ei lasketa käsittelyä odottaviin pyyntöihin. Laskuri päivittyy tietojen haun, käsittelypäätösten ja ilmoitusten lukukuittausten yhteydessä.

Käyttäjä hyväksyi toteutuksen sanomalla ”Tee suunnitellut muutokset”. Alkuun käytetään roolin ja työntekijän valitsinta testausta varten. Toiveille ei ole määräaikaa. Työntekijöiden keskinäiset vuoronvaihdot kuuluvat tähän vaiheeseen.

- Työntekijän aloitusnäkymässä ovat oma seuraava vuoro, omat vuorot ja tunnit; seuraavat välilehdet näyttävät kotiosaston ja kaikkien osastojen vuorot. Vain luonnokset ja valmiit listat välitetään työntekijän vuorolistavastauksessa.
- Vuoro-, vapaa- ja lomatoiveet sekä sairausilmoitukset voi lähettää päivälle tai jaksolle myös ennen vuorolistan luomista. Kommentti on vapaaehtoinen. Vuorotoiveessa voidaan valita osasto ja tarvittaessa manuaaliset kellonajat.
- Oma odottava pyyntö voidaan muokata tai perua. Päätös, perustelu ja tila jäävät historiaan. Hylkäys tarvitsee perustelun. Hyväksytyn vapaan tai loman peruutus tarvitsee suunnittelijan hyväksynnän. Sairausjakson päivien korjaus tarvitsee uuden kuittauksen.
- Sairausilmoituksen vaikutukset alkavat vasta kuittauksesta. Sairausilmoitusta tai sen korjausta ei voi hylätä. Korjauksen kuittaus korvaa vanhan jakson yhdellä tallennuksella.
- Vuoronvaihto tarvitsee ensin vastaanottavan työntekijän suostumuksen ja sen jälkeen suunnittelijan hyväksynnän. Vuorojen henkilöt vaihtuvat samalla tietokantatallennuksella. Alkuperäisten vuorojen muuttuminen, poissaolo tai vuorosääntöjen rikkoutuminen estää hyväksymisen. Pelkkä henkilöstövaje ei estä sitä. Muokattu vaihtoehdotus pyytää suostumuksen uudelleen.
- Hyväksytty vuorotoive korvaa kohdepäivän aiemmat vuorot valitussa listassa. Alkuperäiseen vuoroon kohdistuva muutosehdotus tarkistaa myös alkuperäisen vuoron säilymisen. Ennen listaa hyväksytty vuorotoive siirtyy myöhemmin luotavaan listaan tallennettaessa. Päällekkäisistä listoista valitaan käsittelyssä kohdelista.
- Poissaolo säilyttää alkuperäiset vuorot taustalla mutta poistaa niiden henkilöstö- ja työtunnit. Suunnittelija näkee syyn ja alkuperäisen vuoron päiväsolusta; työntekijöiden listoilla näkyy vain Poissa. Oma käsittelyhistoria näyttää työntekijälle hänen ilmoittamansa tyypin.
- Loma- ja sairaushyvitykset tallennetaan vahvistushetkellä: alkuperäisten työvuorojen palkalliset tunnit, ennen suunnittelua ma–pe viikkotavoite / 5. Julkaistun listan tyhjä päivä tai vapaakoodilla merkitty päivä ei tuota hyvitystä. Vapaapäivistä ei hyvitetä. Hyvitykset eivät myöhemmin muutu tyhjän listan perusteella.
- Sisäiset ilmoitukset tallentuvat uusista pyynnöistä, suostumuksesta, päätöksistä, julkaisemisesta ja omien julkaistujen vuorojen muutoksista. Ilmoituksella on luettu-tila. Toisessa ikkunassa syntyneet tiedot haetaan Päivitä-painikkeilla. Versiotarkistus estää vanhentuneen päätöksen ylikirjoituksen.
- Palvelin omistaa pyyntöjen, poissaolojen ja ilmoitusten tiedot: tavallinen koko työtilan tallennus ei voi korvata käsittelyhistoriaa. Testivalitsimien rinnalle tarvittava varsinainen kirjautuminen ja palvelimen käyttöoikeussuojaus jäävät jatkokehitykseen.

Tarkistukset tässä vaiheessa: 74 laskenta- ja työnkulkutarkistusta, 14 käyttöliittymän apufunktiotestiä, aiemmat 19 HTTP-tarkistusta sekä 27 uutta HTTP-tarkistusta. Selainkokeilussa testattiin roolin ja henkilön vaihto, lomatoiveen lähetys ja hyväksyntä, sairausjakson korjaus ja kuittaus, vuorotoiveen hyväksyminen, vuoronvaihdon koko suostumus- ja hyväksyntäketju, vaihtuneiden vuorojen näkyminen sekä ilmoituksen lukukuittaus. Testit käyttivät erillistä tietokantaa. Pyyntöjen, päätösten, poissaolojen, ilmoitusten ja vuorojen säilyminen varmistettiin myös palvelimen uudelleenkäynnistyksessä. Tuotantokäännös ja sovelluskoodin ESLint-tarkistus onnistuivat.

## Pyyntöjen automaattinen päivitys 4.12.2026

- Suunnittelijan laskuri ja käsittelyjono tarkistetaan automaattisesti viiden sekunnin välein sekä palattaessa selainvälilehdelle. Taustalla oleva piilotettu välilehti ei tee määräaikaistarkistuksia.
- Jos työtilassa on tallentamattomia muutoksia, vain pyynnöt ja ilmoitukset päivittyvät. Vuorot, asetukset ja tallennuksen alkuperäinen versionumero säilyvät. Rinnakkaistallennuksen tarkistus jää voimaan.
- Tallennuksen aikana taustahaku keskeytetään. Yhteyskatkon jälkeen haku yritetään uudelleen seuraavalla tarkistuksella. Päivitä pyynnöt -painike säilyy käytettävissä.

## Poissaolojen väri 4.12.2026

Sairauspoissaolon, loman ja vapaan merkinnöissä käytetään vaaleanpunaista taustaa, tummanpunaista tekstiä ja punaista reunaa. Sama väri koskee suunnittelijan ja työntekijän listoja sekä vapaakoodien selitteitä. Väri määräytyy vapaa/poissaolo-tyypistä eikä koodikirjaimesta, joten se säilyy koodia vaihdettaessa. Työntekijöille syy pysyy piilossa Poissa-merkinnän takana.

## Automaattisuunnittelun suunnittelu 4.12.2026

Käyttäjän uusi rajaus: suunnittelijan asetuksiin lisätään määriteltävä viikoittainen vuorokierto. Esimerkiksi aamu → ilta → yö → aamu. Työntekijöillä voi olla eri aloitusvaihe samassa kierrossa. Automaattisuunnittelu pyrkii toteuttamaan vuoro- ja vapaatoiveet. Toteutumattomat toiveet ilmoitetaan suunnittelijalle, joka hyväksyy tai hylkää ne.

Käyttäjä hyväksyi alla kuvatut kuusi tarkennusta ja antoi toteutusluvan sanomalla ”Tee suunnitellut muutokset”.

### Hyväksytty automaattisuunnittelun toteutus

- Asetuksiin luodaan nimettyjä, järjestettäviä viikkokiertoja. Osastolle valitaan kierto. Työntekijällä on aloitusmaanantai ja aloitusvaihe; kierto jatkuu maanantaisin listasta toiseen. Osaston vuorojärjestelyn kuvaava nimi säilyy erillisenä.
- Kierrosta saa poiketa toiveiden ja henkilöstötarpeen vuoksi. Kotiosastoa suositaan, mutta työntekijöitä voi siirtää muihin osastoihin sallittujen koodien mukaisesti.
- Käytetään osaston työpäiviä ja päiväkohtaisia henkilöstötavoitteita. Tuntitavoitteen ylitys sallitaan ja näytetään huomautuksena.
- Automaatti näyttää toteutuvat ja toteutumattomat vuoro-, vapaa- ja lomatoiveet päivittäin. Jokainen jää suunnittelijan vahvistettavaksi. Hyväksytyt vapaat ja lomat sekä kuitatut sairauspoissaolot pysyvät sitovina nykyisten poissaolosääntöjen mukaan.
- Oletuksena täydennetään vain tyhjät päivät. Erillinen koko listan uudelleenmuodostus korvaa aiemmat vuorot, mutta säilyttää vahvistettujen poissaolojen alkuperäiset vuorot, hyväksytyistä vuorotoiveista ja vaihdoista syntyneet vuorot sekä odottavien muutosehdotusten ja vaihtojen alkuperäiset vuorot.
- Ensin näytetään esikatselu: vuorot, henkilöstövajeet, toiveiden toteutuminen ja perustelut, poikkeamat kierrosta, viikkotuntien ylitykset sekä jakson tuntierot. Käyttöönotto muuttaa paikallista työtilaa; tavallinen tallennus säilyy erillisenä. Listan nykyinen julkaisutila säilyy. Vanhentunut esikatselu pitää muodostaa uudelleen.
- Automaatti lisää vain oletuskellonajat sisältäviä työvuoroja. Koodit ilman oletusaikoja ohitetaan ja ilmoitetaan. Aiemmat manuaaliset vuorot säilyvät oletustäydennyksessä.

Toteutusvalinnat: koodi- ja osastokohtaisia tavoitteita täytetään päivä kerrallaan mahdollisimman monelle paikalle. Päivän työntekijävalinnoissa suositaan vapaa- ja vuorotoiveita, kiertoa, kotiosastoa ja tasaisempaa viikkotuntikertymää. Menetelmä ei takaa koko jakson optimaalista ratkaisua. Henkilöstön loppuessa palautetaan osittainen ehdotus ja vajaukset. Automaatti ei itse lisää päällekkäisiä osastovarauksia. Ennen ankkuriviikkoa olevien päivien kierto lasketaan samasta jatkuvasta kierrosta taaksepäin. Kierto saa sisältää saman koodin useassa vaiheessa ja on enintään 52 viikkoa. Kiertoa vailla olevalla osastolla täytetään henkilöstötavoitteita ilman kiertopreferenssiä. Lepoaika- ja peräkkäisten työpäivien rajat ovat edelleen myöhempi erillinen toteutuskohde.

Tarkistukset: 104 laskenta- ja työnkulkutarkistusta, 14 käyttöliittymän apufunktiotestiä, aiemmat 19 HTTP-tarkistusta ja 18 automaattisuunnittelun HTTP-tarkistusta. Esikatselun todettiin jättävän tietokannan ja toiveiden tilat ennalleen, noudattavan poissaoloja ja osastorajoituksia sekä hylkäävän vanhentuneen version. Selainkokeilussa testattiin kierron luominen ja viikkojen järjestäminen, osaston kierto ja henkilövaiheet, asetusten tallennus, oletustäydennyksen ja uudelleenmuodostuksen esikatselut, toteutumaton vapaatoive ja tuntiylitykset, ehdotuksen käyttöönotto ja tallennus sekä kierron jatkuminen seuraavassa listassa. Tuotantokäännös ja sovelluskoodin ESLint-tarkistus onnistuivat. Testit käyttivät erillistä tietokantaa.
