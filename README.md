#  NekretninaNet - Frontend aplikacija

Ovaj projekat predstavlja frontend web aplikaciju za oglašavanje i upravljanje nekretninama. Aplikacija je izgrađena koristeći moderan **React + Vite** setup, s naglaskom na čist, minimalistički dizajn i responzivnost postignutu putem **React-Bootstrap** biblioteke.

---

## 🛠️ Tehnički detalji okruženja

Ovaj frontend je baziran na standardnom **Vite** predlošku.

| Kategorija | Tehnologija | Svrha |
| :--- | :--- | :--- |
| **Glavni Framework** | React | Izgradnja korisničkog interfejsa. |
| **Build Alat** | Vite | Brzo pokretanje, dev server i Hot Module Replacement (HMR). |
| **Stilizacija** | React-Bootstrap | Responzivan UI i gotove komponente. |
| **Rutiranje** | React Router DOM | Upravljanje navigacijom i rutama. |
| **Plugini** | @vitejs/plugin-react (ili SWC) | Omogućava **Fast Refresh** za brzi razvoj. |
| **Boja Akcenta** | Plava (`primary`) | Glavna boja brenda za tastere, linkove i aktivne elemente. |


---

## Instalacija i pokretanje

### Preduslovi

* **Node.js** (preporučena LTS verzija)
* **npm** ili **Yarn**

### Koraci

1.  **Pozicionirajte se** u korijenski folder projekta.

2.  **Instalirajte zavisnosti:**
    ```bash
    npm install
    # ili yarn install
    ```

3.  **Pokrenite aplikaciju:**
    ```bash
    npm run dev
    # ili yarn dev
    ```

Aplikacija će se pokrenuti na lokalnom razvojnom serveru, najčešće dostupnom na adresi: `http://localhost:5173`.

---


### 1. Javne stranice (Header navigacija)

| Naziv Stranice | Ruta (URL) | Opis |
| :--- | :--- | :--- |
| **Početna** | `/` | Stranica za brzu pretragu i pregled najnovije ponude. |
| **Oglasi** | `/oglasi` | Pregled svih dostupnih nekretnina sa opcijama filtriranja. |
| **Prijava** | `/login` | Stranica za prijavu korisnika. |
| **Registracija** | `/registration` | Stranica za kreiranje novog korisničkog računa. |

### 2. Dashboardi (Zaštićene kontrolne ploče)

| Uloga | Glavna Ruta (URL) | Ključna Funkcionalnost |
| :--- | :--- | :--- |
| **Administrator** | `/admin/dashboard` | Upravljanje korisnicima podrške (simulirane CRUD operacije). |
| **Podrška** | `/support/dashboard` | Upravljanje računima korisnika, obrada zahtjeva i recenzija (organizovano kroz kartice). |
| **Korisnik** | `/user/dashboard` | Upravljanje ličnim oglasima, pregled računa i upita (organizovano kroz kartice). |

---

## Simulacija Interakcija

Sve interakcije s podacima su **simulirane** na frontend nivou.

1.  **Forme:** Podaci iz **Registracije** i **Prijave** se ispisuju u **konzolu** (Developer Tools).
2.  **Dashboard Akcije:** Klikom na dugmad poput "Ažuriraj", "Obriši" ili "Kreiraj" pokreće se **`alert()`** poruka na ekranu, potvrđujući simuliranu akciju.
3.  **Prijava/Odjava:** Nakon (simulirane) Prijave, korisnik se preusmjerava na `/user/dashboard`. Odjava preusmjerava korisnika nazad na `/login`.