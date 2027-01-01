/* Imports */
import type { NextRequest } from 'next/server';

import { getWishlistPage } from '@/services/wishlist.service';
import { parseFilterParams } from '@/utils/destination-filter-params';
import { parsePagination } from '@/utils/pagination-params';

/** Liefert die Wishlist eines Benutzers als JSON. */
export async function GET(request: NextRequest) {
  const params = Object.fromEntries(request.nextUrl.searchParams);
  const result = await getWishlistPage(
    Number(params.userId),
    parseFilterParams(params),
    parsePagination(params),
  );
  return Response.json(result);
}
