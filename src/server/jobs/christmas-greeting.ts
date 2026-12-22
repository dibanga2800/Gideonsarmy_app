import { getLondonYearMonthDay } from '@/lib/dates/celebration'
import { logEvent } from '@/lib/logging'
import { christmasGreetingEmail } from '@/lib/notifications/christmas-email'
import {
	claimNotification,
	enqueueNotifications,
	listUnsentNotifications,
	markNotification,
} from '@/server/notifications/notification-service'
import { createEmailService } from '@/server/notifications/email-service'
import { listActiveMembersForJobs } from '@/server/repositories/job-repository'

const TYPE = 'CHRISTMAS_GREETING'

/** Leaves headroom under the route's 60s limit; the retry run sends the rest. */
const SEND_BUDGET_MS = 45_000

export const isChristmasGreetingDay = (now: Date) => {
	const { month, day } = getLondonYearMonthDay(now)
	return month === 12 && day === 24
}

export const christmasIdempotencyKey = (memberId: string, year: number) =>
	`christmas:${memberId}:${year}`

/**
 * Emails every active member once per year. Safe to run twice: a member's row
 * is claimed before sending, and only failed or never-sent rows are retried.
 */
export const runChristmasGreetingJob = async (now = new Date()) => {
	const { year } = getLondonYearMonthDay(now)
	const members = await listActiveMembersForJobs()

	await enqueueNotifications(
		members.map((member) => ({
			memberId: member.id,
			type: TYPE,
			title: 'Merry Christmas',
			message: 'Christmas greeting from the fellowship.',
			scheduledAt: now.toISOString(),
			idempotencyKey: christmasIdempotencyKey(member.id, year),
		})),
	)

	const unsent = await listUnsentNotifications(
		TYPE,
		members.map((member) => christmasIdempotencyKey(member.id, year)),
	)
	const membersByKey = new Map(
		members.map((member) => [christmasIdempotencyKey(member.id, year), member]),
	)
	let sent = 0
	let failed = 0

	const email = createEmailService()
	const startedAt = Date.now()

	try {
		for (const row of unsent) {
			// Stop before claiming, so a member is never marked sent but not emailed.
			if (Date.now() - startedAt > SEND_BUDGET_MS) {
				break
			}

			const member = membersByKey.get(row.idempotency_key)

			if (!member || !(await claimNotification(row.id))) {
				continue
			}

			const result = await email.send(christmasGreetingEmail(member.first_name, member.email))

			if (result.ok) {
				sent += 1
			} else {
				failed += 1
				await markNotification(row.id, 'FAILED')
			}
		}
	} finally {
		email.close()
	}

	logEvent({
		operation: 'jobs.christmas',
		status: failed > 0 ? 'error' : 'ok',
		errorCategory: failed > 0 ? 'email' : undefined,
	})

	return { members: members.length, sent, failed }
}
