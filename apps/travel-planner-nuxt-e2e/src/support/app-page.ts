/**
 * AppPage – Seitenhelfer (Page Object) für die wiederkehrenden Elemente der App.
 *
 * @remarks
 * Findet Elemente über Rollen, Beschriftungen und Texte wie ein Benutzer –
 * nicht über CSS-Klassen. So bleiben die Tests stabil, wenn sich das Styling
 * ändert (Cypress-Projekte: `support/app.po.ts`).
 */

/* Imports */
import type { Locator, Page } from '@playwright/test';

/* Page Object */
export class AppPage {
  constructor(private readonly page: Page) {}

  /** Hauptüberschrift der Seite. */
  heading(): Locator {
    return this.page.getByRole('heading', { level: 1 });
  }

  /** Hauptnavigation im Header. */
  mainNav(): Locator {
    return this.page.getByRole('navigation', { name: 'Hauptnavigation' });
  }

  /** Button des Benutzermenüs, z. B. „EM – Konto von Erika Mustermann“. */
  accountMenu(firstName: string, lastName: string): Locator {
    return this.page.getByRole('button', { name: `Konto von ${firstName} ${lastName}` });
  }

  /** Alle Reisezielkarten. */
  cards(): Locator {
    return this.page.locator('article');
  }

  /** Karte mit diesem Titel. */
  card(title: string): Locator {
    return this.cards().filter({ has: this.page.getByRole('heading', { name: title }) });
  }

  /** Ergebniszeile der Wishlist, z. B. „Ziele 5–8 von 12“. */
  resultInfo(): Locator {
    return this.page.locator('#ergebnisse');
  }

  /** Seitennavigation der Wishlist; je nach Breite ist nur eine der beiden Varianten sichtbar. */
  pagination(): Locator {
    return this.page.getByRole('navigation', { name: 'Seitennavigation' });
  }

  /** Suchfeld der Filterleiste. */
  searchField(): Locator {
    return this.page.getByRole('searchbox');
  }

  /** Feld über seine sichtbare Beschriftung, z. B. „Saison“. */
  field(label: string): Locator {
    return this.page.getByLabel(label, { exact: true });
  }

  /** Button „+ Zur Wishlist“ eines Reiseziels. */
  addToWishlistButton(title: string): Locator {
    return this.page.getByRole('button', { name: `${title} zur Wishlist hinzufügen` });
  }

  /** Geöffneter Dialog. */
  dialog(): Locator {
    return this.page.getByRole('dialog');
  }

  /** Login-Formular ausfüllen und absenden. */
  async login(email: string, password: string) {
    await this.page.getByLabel('E-Mail').fill(email);
    await this.page.getByLabel('Passwort', { exact: true }).fill(password);
    await this.page.getByRole('button', { name: 'Anmelden' }).click();
  }
}
