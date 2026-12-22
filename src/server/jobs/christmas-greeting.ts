import { getLondonYearMonthDay } from '@/lib/dates/celebration'
import { logEvent } from '@/lib/logging'
import { christmasGreetingEmail } from '@/lib/notifications/christmas-email'
import {
	claimNotification,
	enqueueNotifications,
	listUnsentNotifications,
	markNotification,
	sendDirectEmail,
} from '@/server/notifications/notification-service'
import { listActiveMembersForJobs } from '@/server/repositories/job-repository'

const TYPE = 'CHRISTMAS_GREETING'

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

	for (const row of unsent) {
		const member = membersByKey.get(row.idempotency_key)

		if (!member || !(await claimNotification(row.id))) {
			continue
		}

		const result = await sendDirectEmail(christmasGreetingEmail(member.first_name, member.email))

		if (result.ok) {
			sent += 1
		} else {
			failed += 1
			await markNotification(row.id, 'FAILED')
		}
	}

	logEvent({
		operation: 'jobs.christmas',
		status: failed > 0 ? 'error' : 'ok',
		errorCategory: failed > 0 ? 'email' : undefined,
	})

	return { members: members.length, sent, failed }
}
