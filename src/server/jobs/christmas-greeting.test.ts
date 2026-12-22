import { beforeEach, describe, expect, it, vi } from 'vitest'
import { christmasGreetingEmail } from '@/lib/notifications/christmas-email'

const mocks = vi.hoisted(() => ({
	members: vi.fn(),
	enqueue: vi.fn(),
	unsent: vi.fn(),
	claim: vi.fn(),
	mark: vi.fn(),
	send: vi.fn(),
	close: vi.fn(),
}))

vi.mock('@/server/repositories/job-repository', () => ({ listActiveMembersForJobs: mocks.members }))
vi.mock('@/server/notifications/notification-service', () => ({
	enqueueNotifications: mocks.enqueue,
	listUnsentNotifications: mocks.unsent,
	claimNotification: mocks.claim,
	markNotification: mocks.mark,
}))
vi.mock('@/server/notifications/email-service', () => ({
	createEmailService: () => ({ send: mocks.send, close: mocks.close }),
}))

import { isChristmasGreetingDay, runChristmasGreetingJob } from './christmas-greeting'

const member = { id: 'm1', first_name: 'Ade', email: 'ade@example.com' }
const now = new Date('2026-12-24T05:00:00Z')

describe('christmas greeting', () => {
	beforeEach(() => {
		vi.resetAllMocks()
		mocks.members.mockResolvedValue([member])
		mocks.unsent.mockResolvedValue([{ id: 'n1', idempotency_key: 'christmas:m1:2026' }])
		mocks.claim.mockResolvedValue(true)
		mocks.send.mockResolvedValue({ ok: true })
	})

	it('only runs on 24 December, London time', () => {
		expect(isChristmasGreetingDay(now)).toBe(true)
		expect(isChristmasGreetingDay(new Date('2026-12-23T23:59:00Z'))).toBe(false)
		expect(isChristmasGreetingDay(new Date('2026-12-25T00:00:00Z'))).toBe(false)
	})

	it('emails each member with a per-year idempotency key', async () => {
		await expect(runChristmasGreetingJob(now)).resolves.toEqual({ members: 1, sent: 1, failed: 0 })
		expect(mocks.enqueue.mock.calls[0]?.[0][0].idempotencyKey).toBe('christmas:m1:2026')
		expect(mocks.send).toHaveBeenCalledOnce()
		expect(mocks.close).toHaveBeenCalledOnce()
	})

	it('does not send when another run already claimed the member', async () => {
		mocks.claim.mockResolvedValue(false)
		await runChristmasGreetingJob(now)
		expect(mocks.send).not.toHaveBeenCalled()
	})

	it('leaves members unclaimed once the time budget is spent', async () => {
		const clock = vi.spyOn(Date, 'now').mockReturnValueOnce(0).mockReturnValue(46_000)
		await runChristmasGreetingJob(now)
		expect(mocks.claim).not.toHaveBeenCalled()
		clock.mockRestore()
	})

	it('marks a failed send so the next run retries it', async () => {
		mocks.send.mockResolvedValue({ ok: false })
		await expect(runChristmasGreetingJob(now)).resolves.toMatchObject({ failed: 1 })
		expect(mocks.mark).toHaveBeenCalledWith('n1', 'FAILED')
	})

	it('escapes the member name and references the inline tree', () => {
		const mail = christmasGreetingEmail('<b>Ade</b>')
		expect(mail.html).not.toContain('<b>Ade</b>')
		expect(mail.html).toContain(`cid:${mail.inlineImages?.[0]?.cid}`)
	})
})
