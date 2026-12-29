/**
 * AppPage – Seitenhelfer (Page Object) für die wiederkehrenden Elemente der App.
 *
 * @remarks
 * Findet Elemente über Rollen, Beschriftungen und Texte wie ein Benutzer –
 * nicht über CSS-Klassen. So bleiben die Tests stabil, wenn sich das Styling
 * ändert (Cypress-Projekte: `support/app.po.ts`).
 */

/* Imports */
import { expect, type Locator, type Page } from '@playwright/test';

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

  /** Seitennavigation der Wishlist. */
  pagination(): Locator {
    return this.page.getByRole('navigation', { name: 'Seitennavigation' });
  }

  /** Suchfeld der Filterleiste. */
  searchField(): Locator {
    return this.page.getByRole('searchbox');
  }

  /**
   * Sucht über das Suchfeld und wartet, bis die Suche in der Adresse steht.
   *
   * Next.js rendert die Seite auf dem Server; tippt der Test vor der Hydration,
   * kommt die Eingabe nicht bei React an und es wird nie navigiert. `toPass`
   * wiederholt die Eingabe deshalb, bis `?search=` in der Adresse steht.
   */
  async search(text: string): Promise<void> {
    await expect(async () => {
      await this.searchField().fill(text);
      await expect(this.page).toHaveURL(/[?&]search=/, { timeout: 1_000 });
    }).toPass();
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
