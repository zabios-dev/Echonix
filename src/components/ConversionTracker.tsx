'use client'

import { useEffect, useRef } from 'react'

const GA_MEASUREMENT_ID = 'G-10W2YPK7PW'
const TEST_STORAGE_KEY = 'echonix_ga_test'
const DEDUPE_WINDOW_MS = 800

/** Resolve a semantic location label from the clicked element's closest landmark. */
function getLocation(el: Element): string {
  if (el.closest('nav, [class*="navbar"], #mobile-menu')) return 'navbar'
  if (el.closest('footer, [class*="footer"]')) return 'footer'
  if (el.closest('[class*="final-cta"], [id="contact"]')) return 'cta_banner'
  if (el.closest('[class*="midcta"], [class*="mid-cta"]')) return 'cta_banner'
  if (el.closest('[class*="floating-wa"]')) return 'footer'
  if (
    el.closest('[class*="location"], [class*="LocationPage"]') ||
    (typeof window !== 'undefined' && window.location.pathname.startsWith('/solar-'))
  ) {
    return 'location_page'
  }
  if (el.closest('section:first-of-type, [class*="hero"]')) return 'hero'
  return 'hero'
}

/** Resolve branch from footer map links (Tirur = first branch, Kozhikode = second). */
function getBranch(href: string, el: Element): string | undefined {
  if (!href.includes('maps.app.goo.gl') && !href.includes('google.com/maps')) return undefined
  // Footer branch blocks carry a data-branch attribute set by the footer markup,
  // or fall back to URL matching the two known map slugs.
  const branchBlock = el.closest('[data-branch]')
  if (branchBlock) return (branchBlock as HTMLElement).dataset.branch
  // Fallback: Tirur map slug vs Kozhikode map slug
  if (href.includes('UGgr2VUAZdg4TGLMA')) return 'tirur'
  if (href.includes('uXpnNkPsss4np3gV7')) return 'kozhikode'
  return undefined
}

/** Check and persist test/debug traffic flag via URL params (?ga_test=1 or ?debug_mode=true). */
function isTestTraffic(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const params = new URLSearchParams(window.location.search)
    const gaTest = params.get('ga_test') ?? params.get('test_traffic')
    const debugMode = params.get('debug_mode')

    if (gaTest === '0' || gaTest === 'false' || debugMode === 'false') {
      window.sessionStorage.removeItem(TEST_STORAGE_KEY)
      return false
    }
    if (
      gaTest === '1' ||
      gaTest === 'true' ||
      debugMode === '1' ||
      debugMode === 'true'
    ) {
      window.sessionStorage.setItem(TEST_STORAGE_KEY, '1')
      return true
    }
    return window.sessionStorage.getItem(TEST_STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

function getGtag(): ((...args: unknown[]) => void) | null {
  if (typeof window === 'undefined') return null
  const win = window as unknown as {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
  if (typeof win.gtag === 'function') return win.gtag
  // Ensure early mobile taps before gtag.js finishes loading still queue into dataLayer
  win.dataLayer = win.dataLayer || []
  win.gtag = function gtag(...args: unknown[]) {
    win.dataLayer!.push(args)
  }
  return win.gtag
}

function fireGtag(
  event: string,
  params: Record<string, string | boolean | undefined>
) {
  const gtag = getGtag()
  if (!gtag) return

  const testMode = isTestTraffic()
  const merged: Record<string, string | boolean | undefined> = {
    ...params,
    ...(testMode ? { debug_mode: true, traffic_type: 'test' } : {}),
  }

  // Strip undefined keys so GA4 payload is clean
  const clean = Object.fromEntries(
    Object.entries(merged).filter(([, v]) => v !== undefined)
  )
  gtag('event', event, { transport_type: 'beacon', ...clean })
}

export default function ConversionTracker() {
  const lastFiredRef = useRef<Record<string, number>>({})

  useEffect(() => {
    if (isTestTraffic()) {
      const gtag = getGtag()
      gtag?.('config', GA_MEASUREMENT_ID, {
        debug_mode: true,
        traffic_type: 'test',
      })
    }
  }, [])

  useEffect(() => {
    const shouldSkipDuplicate = (key: string) => {
      const now = Date.now()
      const prev = lastFiredRef.current[key] ?? 0
      if (now - prev < DEDUPE_WINDOW_MS) return true
      lastFiredRef.current[key] = now
      return false
    }

    const handleClick = (e: MouseEvent) => {
      const anchor = (e.target as Element).closest('a')
      if (!anchor) return
      const href = anchor.getAttribute('href') ?? ''

      const link_location = getLocation(anchor)
      const page_path = window.location.pathname

      if (href.startsWith('https://wa.me') || href.startsWith('https://api.whatsapp.com')) {
        if (shouldSkipDuplicate(`whatsapp_click:${href}`)) return
        fireGtag('whatsapp_click', { link_location, page_path })
      } else if (href.startsWith('tel:')) {
        if (shouldSkipDuplicate(`call_click:${href}`)) return
        fireGtag('call_click', { link_location, page_path })
      } else if (href.includes('google.com/maps') || href.includes('maps.app.goo.gl')) {
        if (shouldSkipDuplicate(`directions_click:${href}`)) return
        const branch = getBranch(href, anchor)
        fireGtag('directions_click', { link_location, page_path, branch })
      }
    }

    const handleFormSuccess = () => {
      if (shouldSkipDuplicate('quote_form_submit')) return
      fireGtag('quote_form_submit', { page_path: window.location.pathname })
    }

    document.addEventListener('click', handleClick)
    document.addEventListener('echonix:quote_submitted', handleFormSuccess)
    return () => {
      document.removeEventListener('click', handleClick)
      document.removeEventListener('echonix:quote_submitted', handleFormSuccess)
    }
  }, [])

  return null
}
