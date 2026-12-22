import { NextResponse, type NextRequest } from 'next/server'
import { logEvent } from '@/lib/logging'
import { isChristmasGreetingDay, runChristmasGreetingJob } from '@/server/jobs/christmas-greeting'
import { isCronAuthorized } from '@/server/jobs/cron-auth'

export const dynamic = 'force-dynamic'
// One SMTP send per member, in sequence.
export const maxDuration = 300

export const GET = async (request: NextRequest) => {
	if (!isCronAuthorized(request)) {
		logEvent({
			operation: 'jobs.christmas',
			status: 'denied',
			errorCategory: 'authorization',
		})
		return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
	}

	const now = new Date()

	if (!isChristmasGreetingDay(now)) {
		return NextResponse.json({ skipped: true, reason: 'not-24-december' })
	}

	return NextResponse.json(await runChristmasGreetingJob(now))
}

export const POST = GET
