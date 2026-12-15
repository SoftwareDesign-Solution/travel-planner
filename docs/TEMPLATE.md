# Template

Vorlagen für Code-Struktur, TSDoc-Header und Workshop-/Aufgaben-Marker in `travel-planner-vue` und `travel-planner-react`. Format und Regeln der Marker stehen ausführlich in der `ROADMAP.md` (Abschnitte „Workshop-Marker“, „Aufgaben-Marker“, „Kombination“).

## Allgemeine Regeln

- Kommentare im Code sind **TSDoc** (`/** … */`) für Dokumentation und Marker, `/* … */` nur für die Abschnitts-Überschriften.
- Leere Abschnitte bleiben stehen — die feste Reihenfolge macht jede Datei gleich lesbar.
- Jede Datei beginnt mit einem TSDoc-Header: erste Zeile = Name und Zweck in einem Satz, danach optional `@remarks`, `@example`, `@see`.
- `@workshop <kurs>` im Header nur, wenn die **ganze Datei** zu genau einem Kurs gehört.
- Props, exportierte Funktionen und Typen bekommen eine eigene TSDoc-Zeile.
- Sprache der Kommentare: Deutsch; Bezeichner im Code: Englisch.

## TSDoc-Header

```ts
/**
 * DestinationCard – zeigt ein Reiseziel als Karte mit Bild, Titel, Tags und Preis.
 *
 * @remarks
 * Wird im Katalog und in der Wishlist verwendet. Die Aktionszeile
 * (z. B. „Zur Wishlist“ oder „Bearbeiten/Löschen“) kommt von außen.
 *
 * @see WishlistPage
 */
```

Nur für kursspezifische Dateien zusätzlich:

```ts
/**
 * Pinia-Colada-Queries für Reiseziele.
 *
 * @workshop vue-advanced
 */
```

## Vue – Single File Component

```vue
<script setup lang="ts">
/**
 * DestinationCard – zeigt ein Reiseziel als Karte mit Bild, Titel, Tags und Preis.
 *
 * @remarks
 * Die Aktionszeile wird über den Slot `actions` übergeben.
 */

/* Imports */
import { computed } from 'vue'

import type { Destination } from '@/schemas/destination.schema'
import { formatPrice } from '@/utils/format-price'

/* Constants */

/* Interfaces / Types */

/* Props */
const props = defineProps<{
  /** Anzuzeigendes Reiseziel. */
  destination: Destination
}>()

/* Models */

/* Emits */

/* Slots */
defineSlots<{
  /** Aktionszeile unter dem Karteninhalt (max. zwei Buttons). */
  actions?: () => unknown
}>()

/* Composables */

/* State */

/* Computed Properties */
const formattedPrice = computed(() => formatPrice(props.destination.price))

/* Functions */

/* Watchers */

/* Lifecycle Hooks */

/* Expose */
</script>

<template>
  <article class="card">
    <!-- Bild -->
    <img :src="destination.imageUrl" :alt="destination.title" />

    <!-- Inhalt -->
    <h3>{{ destination.title }}</h3>
    <p>{{ destination.description }}</p>
    <p>{{ formattedPrice }}</p>

    <!-- Aktionen -->
    <slot name="actions" />
  </article>
</template>
```

```ts
/* Imports */

/* Constants */

/* Interfaces / Types */

/* Props */

/* Models */

/* Emits */

/* Slots */

/* Composables */

/* State */

/* Computed Properties */

/* Functions */

/* Watchers */

/* Lifecycle Hooks */

/* Expose */
```

## React – Komponente

```tsx
/**
 * DestinationCard – zeigt ein Reiseziel als Karte mit Bild, Titel, Tags und Preis.
 *
 * @remarks
 * Die Aktionszeile wird über die Prop `actions` übergeben.
 */

/* Imports */
import type { ReactNode } from 'react'

import type { Destination } from '@/schemas/destination.schema'
import { formatPrice } from '@/utils/format-price'

/* Constants */

/* Interfaces / Types */

/* Props */
// Exportiert, damit Stories die Props benennen können (composite/declaration, sonst TS4023)
export interface DestinationCardProps {
  /** Anzuzeigendes Reiseziel. */
  destination: Destination
  /** Aktionszeile unter dem Karteninhalt (max. zwei Buttons). */
  actions?: ReactNode
}

/* Component */
export function DestinationCard({ destination, actions }: DestinationCardProps) {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */

  /* State */

  /* Derived Values */
  const formattedPrice = formatPrice(destination.price)

  /* Functions / Event Handlers */

  /* Effects */

  /* Render */
  return (
    <article className="card">
      {/* Bild */}
      <img src={destination.imageUrl} alt={destination.title} />

      {/* Inhalt */}
      <h3>{destination.title}</h3>
      <p>{destination.description}</p>
      <p>{formattedPrice}</p>

      {/* Aktionen */}
      {actions}
    </article>
  )
}
```

## Module ohne UI (Service, Schema, Utils, Store, Composable, Hook)

```ts
/**
 * Destination-Service – liest und schreibt Reiseziele über die Mock-API.
 *
 * @remarks
 * Einzelne benannte Funktionen statt eines Service-Objekts.
 */

/* Imports */
import { apiClient } from '@/services/api-client'
import type { Destination } from '@/schemas/destination.schema'

/* Constants */
const ENDPOINT = '/destinations'

/* Interfaces / Types */

/* Functions */

/**
 * Lädt alle Reiseziele.
 *
 * @returns Liste aller Reiseziele
 */
export async function getDestinations(): Promise<Destination[]> {
  const { data } = await apiClient.get<Destination[]>(ENDPOINT)
  return data
}
```

## Basic / Advanced (Workshop-Marker)

Ersetzt das frühere `// BASIC:` / `// ADVANCED:`. Advanced ist aktiv, Basic wird **zeilenweise mit `// `** auskommentiert. Jeder Marker steht als eigene Zeile.

```ts
/* Functions */

/** @workshop-begin vue-advanced Registrierung über Pinia-Colada-Mutation */
const submit = handleSubmit(async (data: RegisterData) => {
  await registerUser(data)
})
/** @workshop-end */

/** @workshop-begin vue-basics Registrierung mit axios direkt im Formular */
// const submit = handleSubmit(async (data: RegisterData) => {
//   const response = await axios.post('http://localhost:4000/register', data)
//   console.log(response.data)
// })
/** @workshop-end */
```

Imports, die nur eine Variante braucht, kommen in einen eigenen Block im Abschnitt `/* Imports */`:

```ts
/* Imports */
import { useForm } from '@vuehookform/core'

/** @workshop-begin vue-advanced */
import { useRegisterMutation } from '@/features/auth/queries/register.mutation'
/** @workshop-end */

/** @workshop-begin vue-basics */
// import axios from 'axios'
/** @workshop-end */
```

Im Template bzw. JSX:

```vue
<!-- @workshop-begin vue-advanced -->
<button type="button" @click="refetch()">Erneut versuchen</button>
<!-- @workshop-end -->
```

```tsx
{/* @workshop-begin react-advanced */}
<button type="button" onClick={() => refetch()}>Erneut versuchen</button>
{/* @workshop-end */}
```

## Aufgaben (Aufgaben-Marker)

Werden erst gesetzt, wenn die App vollständig lauffähig ist. Die Lösung ist aktiv, der Starter steht im Block-Kommentar.

```tsx
/** @exercise-begin react-basics/03 DestinationCard bauen */
/** @solution-start */
export function DestinationCard({ destination, actions }: DestinationCardProps) {
  return <article className="card">…</article>
}
/** @solution-end */
/** @exercise-starter
export function DestinationCard({ destination, actions }: DestinationCardProps) {
  // TODO: Aufgabe 3 – Karte mit Bild, Titel, Beschreibung und Preis umsetzen
  return null
}
*/
/** @exercise-end */
```

## Kombination (Kurs + Aufgabe)

Kurs außen → Aufgabe → Lösung innen, in umgekehrter Reihenfolge schließen. Im inaktiven Kurs-Block werden auch die Aufgaben-Marker mit `// ` auskommentiert.

```ts
/** @workshop-begin vue-advanced Registrierung über Pinia-Colada-Mutation */
/** @exercise-begin vue-advanced/04 Registrierung mit useMutation */
/** @solution-start */
const submit = handleSubmit(async (data: RegisterData) => {
  await registerUser(data)
})
/** @solution-end */
/** @exercise-starter
// TODO: Aufgabe 4 – registerUser aus der Mutation aufrufen
const submit = handleSubmit(async (data: RegisterData) => {})
*/
/** @exercise-end */
/** @workshop-end */

/** @workshop-begin vue-basics Registrierung mit axios direkt im Formular */
// /** @exercise-begin vue-basics/05 Registrierung absenden */
// /** @solution-start */
// const submit = handleSubmit(async (data: RegisterData) => {
//   const response = await axios.post('http://localhost:4000/register', data)
//   console.log(response.data)
// })
// /** @solution-end */
// /** @exercise-starter
// // TODO: Aufgabe 5 – Formulardaten per axios an /register senden
// const submit = handleSubmit(async (data: RegisterData) => {})
// */
// /** @exercise-end */
/** @workshop-end */
```
