'use client'

import { useEffect, useRef, useState } from 'react'
import { Icon } from '@/components/icons'

const MIXLR_EMBED = 'https://mixlr.com/rccg-radio/embed'
const MIXLR_FALLBACK = 'https://myrccgradio.mixlr.com/'

const panelButtonClass =
	'inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-gold-400'

/**
 * RCCG Radio, one tap away on every page. It lives in the app frame so it keeps
 * playing while members move around. The third-party player only loads once
 * someone asks for it; "Hide" keeps it playing and "Stop" removes it.
 */
export const RadioDock = () => {
	const [loaded, setLoaded] = useState(false)
	const [open, setOpen] = useState(false)
	const openerRef = useRef<HTMLButtonElement>(null)
	const hideRef = useRef<HTMLButtonElement>(null)

	useEffect(() => {
		if (open) {
			hideRef.current?.focus()
		}
	}, [open])

	const closePanel = (stop: boolean) => {
		setOpen(false)
		if (stop) {
			setLoaded(false)
		}
		// The opener is only visible again after this render.
		requestAnimationFrame(() => openerRef.current?.focus())
	}

	return (
		<>
			<button
				ref={openerRef}
				type="button"
				className={`fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-40 inline-flex min-h-12 items-center gap-2 rounded-full bg-navy-900 px-4 text-sm font-semibold text-white shadow-raised ring-1 ring-gold-400/60 hover:bg-navy-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-600 ${open ? 'hidden' : ''}`}
				aria-expanded={open}
				onClick={() => {
					setLoaded(true)
					setOpen(true)
				}}
			>
				<Icon name="radio" className="h-5 w-5 text-gold-300" />
				<span className="hidden sm:inline">{loaded ? 'Show radio' : 'RCCG Radio'}</span>
				<span className="sm:hidden">Radio</span>
			</button>
			{loaded ? (
				<section
					aria-label="RCCG Radio"
					className={`fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 rounded-xl bg-navy-950 p-2 shadow-raised ring-1 ring-gold-400/40 sm:left-auto sm:right-4 sm:w-96 ${open ? '' : 'pointer-events-none invisible'}`}
				>
					<div className="flex items-center gap-1 pl-2">
						<Icon name="radio" className="h-5 w-5 shrink-0 text-gold-300" />
						<h2 className="ml-1 flex-1 text-sm font-semibold text-white">RCCG Radio</h2>
						<button ref={hideRef} type="button" className={panelButtonClass} onClick={() => closePanel(false)}>
							Hide
						</button>
						<button type="button" className={panelButtonClass} onClick={() => closePanel(true)}>
							Stop
						</button>
					</div>
					<iframe
						title="RCCG Radio live player"
						src={MIXLR_EMBED}
						className="h-40 w-full rounded-lg bg-white"
						referrerPolicy="strict-origin-when-cross-origin"
						allow="autoplay"
					/>
					<a
						href={MIXLR_FALLBACK}
						className="flex min-h-11 items-center justify-center text-xs text-white/70 underline underline-offset-2 hover:text-white"
						rel="noreferrer"
						target="_blank"
					>
						Player not starting? Open the full stream
					</a>
				</section>
			) : null}
		</>
	)
}
