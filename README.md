# Ongelma

Usean osaston työvuorolistassa suunnittelijan pitää huomioida samanaikaisesti osastojen henkilöstötarve, työntekijöiden käytettävyys ja erilaiset työvuorot. Muutos yhden henkilön vuoroon voi jättää toiselle osastolle miehitysvajeen tai aiheuttaa päällekkäisen varauksen.

Projektin tavoitteena on selvittää, miten ohjelmisto voi helpottaa listan laatimista ja tarkistamista. Työn lopuksi arvioidaan, helpottiko tekoälyn laatima ehdotus seuraavan työvuorolistan suunnittelua ja millaista korjaustyötä ehdotus vaati.

# Ohjelmiston suunnittelu ja toteutus

## Vuorokoodit

Järjestelmässä voidaan määritellä vuorotyyppejä kirjaimilla A–R. Jokaisella käytössä olevalla koodilla on oma merkitys. Esimerkiksi A voi tarkoittaa aamuvuoroa klo 7–15, B iltavuoroa klo 14–22, C yövuoroa klo 22–7 ja D vapaapäivää. Koodien merkityksiä voi määritellä järjestelmässä, ja työvuorolistassa näkyy käytettyjen koodien selite. Työvuorolle tallennetaan alkamis- ja päättymisaika. Vuoro voi päättyä aloituspäivää seuraavana päivänä.

## Henkilöt ja osastot

Järjestelmässä hallitaan työntekijöitä ja osastoja sekä määritellään, millä osastoilla kukin voi työskennellä. Jokaisesta vuoromerkinnästä selviää henkilö, päivämäärä, vuorokoodi ja osasto. Jos sama henkilö voi työskennellä usealla osastolla, järjestelmä tarkistaa hänen vuorojensa päällekkäisyydet osastojen välillä.

## Kolmen viikon työvuorolista

Suunnittelija valitsee jakson aloituspäivän, ja järjestelmä avaa 21 päivän suunnittelunäkymän. Suunnittelija voi lisätä, vaihtaa ja poistaa vuoroja sekä tarkastella listaa henkilöittäin ja osastoittain. Jakso tallennetaan ja voidaan avata myöhemmin muokattavaksi. Seuraavan jakson suunnittelun voi aloittaa aiemman listan pohjalta.

## Listan tarkistus

Järjestelmä ilmoittaa, jos henkilölle merkitään päällekkäisiä vuoroja, vuoro osuu poissaoloon tai osastolta puuttuu tarvittava miehitys. Ilmoituksesta käy ilmi, mitä henkilöä, osastoa tai päivää se koskee. Tarkistuksia käytetään sekä käsin laaditulle että tekoälyn ehdottamalle listalle.

# Teknologiat

Sovellus toteutetaan React, C#/.NET, Dapper ja Sqlite teknologioilla.

# Ohjeet sovelluksen paikalliseen käyttöön

TODO:
Tähän ohjeet kuinka sovelluksen saa toimimaan paikallisesti omalla koneella
