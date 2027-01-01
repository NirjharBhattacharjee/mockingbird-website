import type { Handle } from 'remix/component'

import { type CreditId, credit } from '../credits.ts'

/** Whose film a picture is from. The licence asks for it wherever one shows. */
export function MadeFrom(handle: Handle<{ id: CreditId }>) {
  return () => {
    let { title, year, by, href, licence, licenceHref } = credit(handle.props.id)!
    return (
      <p class="film-credit">
        Made from <a href={href}>{title}</a>, © {year} {by}, <a href={licenceHref}>{licence}</a>
      </p>
    )
  }
}
