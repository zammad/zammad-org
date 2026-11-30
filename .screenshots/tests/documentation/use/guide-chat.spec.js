// Screenshots of the customer chat page on the Fast Lane screenshot stack.
//
// The stack seeds the chat feature (`chat: true` in auto_wizard.json) and one `default` topic, which
// zammad-stack/seeds/seeds.rb renames to B2C Support and completes with a B2B Support one. There is no customer:
// the visitors below open `assets/chat-mock.html`, a page that only embeds the shipped chat widget (copied there by
// zammad-stack/start.sh). The agent is a seeded user, whose welcome messages the test adds before it shoots the
// settings flyout.
import { test, expect, screenshot, box, loginAs } from '../../../support/screenshots.js'

// The first chat, which the mock page embeds with chatId 1.
const topics = ['B2C Support', 'B2B Support']
const topic = topics[0]

// Per topic, matching the ids the stack seeds: 1 is B2C Support, 2 is B2B Support.
const welcomeMessages = {
  'B2C Support': [
    'Hi! Welcome to our shop. How can I help you today?',
    'Hello, thanks for reaching out. What can I do for you?',
  ],
  'B2B Support': ['Thank you for contacting our business support. How may we help you today?'],
}

const customerMessage = 'Hi, I need help with my order.'
const agentMessage = 'Hello! I am happy to help. What is your order number?'
const customerFollowUp = 'Sure, it is order 4711.'
const agentFollowUp = 'Thanks! It shipped this morning and should arrive tomorrow.'

// The rectangle around the given elements, with a little air.
const around = (rects, padding = 16) => {
  const left = Math.max(0, Math.min(...rects.map((rect) => rect.x)) - padding)
  const top = Math.max(0, Math.min(...rects.map((rect) => rect.y)) - padding)
  const right = Math.max(...rects.map((rect) => rect.x + rect.width)) + padding
  const bottom = Math.max(...rects.map((rect) => rect.y + rect.height)) + padding
  return { x: left, y: top, width: right - left, height: bottom - top }
}

test.describe('customer chat screenshots', () => {
  // Narrower than the suite's 1920x1080: the chat windows and the flyout are what the page shows, and the docs column
  // scales them to 832 pixels. A smaller viewport keeps the text of those crops readable.
  test.use({ viewport: { width: 1152, height: 720 } })

  test('chat page, waiting queue, settings, conversation and ticket', async ({ page, browser }) => {
    const openVisitor = async () => {
      const context = await browser.newContext()
      const visitor = await context.newPage()
      await visitor.goto('/assets/chat-mock.html')
      const launcher = visitor.locator('.zammad-chat')
      await expect(launcher).toBeVisible()
      await launcher.click({ position: { x: 60, y: 30 } })
      return { context, visitor }
    }

    await loginAs(page, 'AGENT1')

    await page.goto('/desktop/chat')
    await expect(page.getByRole('button', { name: 'Settings' })).toBeVisible()

    // Subscribe to both topics, so that the availability switch can be turned on and the flyout shows two.
    await page.getByRole('button', { name: 'Settings' }).click()
    for (const name of topics) {
      const topicSwitch = page.getByRole('switch', { name })
      await expect(topicSwitch).toBeVisible()
      if ((await topicSwitch.getAttribute('aria-checked')) === 'false') await topicSwitch.click()
    }

    // Every topic gets its messages, so the flyout shows both lists filled.
    for (const [index, name] of topics.entries()) {
      const list = page.locator(`[id^="topic${index + 1}Phrases-"]`)
      if (!(await list.getByText('No welcome messages added yet.').isVisible().catch(() => false))) continue
      for (const message of welcomeMessages[name]) {
        await list.getByRole('button', { name: 'Add welcome message' }).click()
        const input = list.getByRole('textbox', { name: 'Welcome message' })
        await input.fill(message)
        await input.press('Enter')
      }
    }

    await page.getByRole('button', { name: 'Submit' }).click()
    await expect(page.getByText('Chat settings', { exact: true })).toHaveCount(0)

    const availability = page.getByRole('switch', { name: 'Chat availability' })
    if ((await availability.getAttribute('aria-checked')) === 'false') {
      await availability.click()
      await expect(availability).toHaveAttribute('aria-checked', 'true')
    }

    // An interrupted run can leave waiting customers behind. End them, so the queue shows only the visitors below.
    for (let guard = 0; guard < 25; guard++) {
      const accept = page.getByRole('button', { name: 'Accept chat' })
      if (!(await accept.isVisible().catch(() => false))) break
      await accept.click()
      await page.getByRole('button', { name: 'Disconnect' }).click()
      await page.getByRole('button', { name: 'End conversation' }).click({ timeout: 2000 }).catch(() => {})
      await page.getByRole('button', { name: 'Close' }).click()
    }

    // Separate browser contexts, as visitors without a Zammad session would use them. They open one after another:
    // the queue is ordered by arrival, so the first visitor is the one the agent accepts and whose messages are
    // asserted below. Opening them together would leave that order to chance.
    const waitingCounter = page.getByText('Waiting customers', { exact: true }).locator('..')
    const visitors = []
    for (let count = 1; count <= 3; count++) {
      visitors.push(await openVisitor())
      await expect(waitingCounter).toContainText(String(count))
    }
    const customer = visitors.at(0).visitor

    // The visitor is queued; the agent sees the waiting customer and the queue prompt.
    await expect(page.getByText('Waiting customers', { exact: true })).toBeVisible()
    await expect(page.getByText('There are waiting customers', { exact: true })).toBeVisible()

    // The navigation entry with its switch and the counter badge.
    const sidebar = await page.locator('aside').first().boundingBox()
    const navTitle = await page.getByText('Navigation', { exact: true }).boundingBox()
    const phoneRow = await page.getByText('Phone', { exact: true }).first().boundingBox()
    const navTop = navTitle.y - 12
    await screenshot(page, 'chat-nav', {
      x: sidebar.x,
      y: navTop,
      width: sidebar.width,
      height: phoneRow.y + phoneRow.height + 12 - navTop,
    })

    // The queue behind the waiting counter.
    await page.getByRole('button', { name: 'Show waiting customers' }).click()
    const queue = page.getByRole('region', { name: 'Show waiting customers' })
    await expect(queue.getByText(`${topic} #`, { exact: false })).toHaveCount(3)
    const firstTitle = await queue.getByText(`${topic} #`, { exact: false }).first().innerText()
    // The three counters and the queue below them; the page around them is empty.
    const waitingLabel = await page.getByText('Waiting customers', { exact: true }).boundingBox()
    const activeAgents = await page.getByRole('button', { name: 'Show active agents' }).boundingBox()
    const queueBox = await queue.boundingBox()
    await screenshot(page, 'chat-waiting', around([waitingLabel, activeAgents, queueBox]))
    await page.keyboard.press('Escape')

    await page.getByRole('button', { name: 'Accept chat' }).click()
    const editor = page.locator('[id^="chat-composer-"]')
    await expect(editor).toBeVisible()

    const chatWindow = page.locator('section').filter({ hasText: firstTitle }).first()
    await expect(chatWindow).toBeVisible()

    // The visitor writes, the agent answers.
    await expect(customer.locator('.zammad-chat-input')).toHaveAttribute('contenteditable', 'true')
    await customer.locator('.zammad-chat-input').click()
    await customer.locator('.zammad-chat-input').type(customerMessage)
    await customer.locator('.zammad-chat-send').click()

    await expect(chatWindow.getByText(customerMessage)).toBeVisible()
    await editor.click()
    await editor.type(agentMessage)
    await editor.press('Enter')
    await expect(chatWindow.getByText(agentMessage)).toBeVisible()

    await customer.locator('.zammad-chat-input').click()
    await customer.locator('.zammad-chat-input').type(customerFollowUp)
    await customer.locator('.zammad-chat-send').click()
    await expect(chatWindow.getByText(customerFollowUp)).toBeVisible()

    await editor.click()
    await editor.type(agentFollowUp)
    await editor.press('Enter')
    await expect(chatWindow.getByText(agentFollowUp)).toBeVisible()

    // The overview with a running conversation, which fills the workspace better than the empty queue.
    await screenshot(page, 'chat-page')

    // The settings flyout, with the topic and its welcome messages. It needs more height than the chat shots.
    await page.setViewportSize({ width: 1152, height: 900 })
    await page.getByRole('button', { name: 'Settings' }).click()
    await expect(page.getByText('Max. concurrent chats', { exact: false })).toBeVisible()
    // The flyout only, not the page the backdrop dims.
    const flyout = page.locator('[aria-labelledby$="-title"]')
    await expect(flyout).toHaveCount(1)
    await screenshot(page, 'chat-settings', await box(flyout, 0))
    await page.keyboard.press('Escape')
    await expect(page.getByText('Chat settings', { exact: true })).toHaveCount(0)
    await page.setViewportSize({ width: 1152, height: 720 })

    // Ending the conversation offers the ticket.
    await page.getByRole('button', { name: 'Disconnect' }).click()
    await page.getByRole('button', { name: 'End conversation' }).click()
    const ticketButton = page.getByRole('button', { name: 'Turn chat into a ticket' })
    await expect(ticketButton).toBeVisible()
    await screenshot(page, 'chat-ticket', await box(chatWindow, 0))

    // Leave no queue and no availability behind for the following specs.
    await page.getByRole('button', { name: 'Close' }).click()
    for (let guard = 0; guard < 5; guard++) {
      const accept = page.getByRole('button', { name: 'Accept chat' })
      if (!(await accept.isVisible().catch(() => false))) break
      await accept.click()
      await page.getByRole('button', { name: 'Disconnect' }).click()
      await page.getByRole('button', { name: 'End conversation' }).click({ timeout: 2000 }).catch(() => {})
      await page.getByRole('button', { name: 'Close' }).click()
    }
    if ((await availability.getAttribute('aria-checked')) === 'true') await availability.click()

    for (const { context } of visitors) await context.close()
  })
})