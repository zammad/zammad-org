---
order: 6
title: Customer chat
---

# Customer chat

The customer chat lets visitors of your website talk to your agents in real time. They see a chat widget on the site
and can start a conversation while at least one agent is available. Conversations appear in Zammad, so you handle them
next to your tickets and can [turn one into a ticket](#turn-a-chat-into-a-ticket) at any time.

This feature is optional. Your admin has to set up a chat channel under _Channels > Chat_ and embed the widget in the
website first. With the permission for it, the **Customer Chat** entry appears in the navigation. It stays hidden
while the chat feature is switched off.

## Chat availability

The switch next to **Customer Chat** decides whether customers can reach you. It sits in the navigation block:

![Screenshot shows the navigation block with the customer chat entry and its availability switch](/screenshots/generated/documentation/use/guide-chat/chat-nav.png)

- Switched on, you count as available and incoming requests appear in the waiting queue, where you pick them up.
  Zammad notifies you about them.
- Switched off, no new requests come in for you. Conversations you are already in stay open, so you can finish them
  first.
- The switch stays disabled while no topic is selected, unless there is only one topic, which Zammad selects for you.

Availability needs the Zammad tab to stay open. Zammad checks about every minute whether the tab is still there.
If it has not heard from the tab for about two minutes, you are no longer counted as available. If you close the tab,
you drop out of the queue shortly after.

If a customer is waiting and you do not take the chat, Zammad switches you off as well. After 120 seconds by default
it sets you offline and tells you `Chat not answered, automatically set to offline.` The customer stays in the queue
for the other agents, and the time starts over whenever you accept a chat.

The timer does not run while you have reached your **Max. concurrent chats**: you cannot accept another chat then,
so Zammad leaves you available. The timeout is the setting `chat_agent_idle_timeout`. It is not part of the interface
and has to be changed in the console.

Customers see the chat widget on the website only while at least one agent is available. If nobody is, the widget is
not shown at all.

## Chat settings

`Settings` at the top of the chat page opens the chat settings flyout. They are personal, so every agent sets them up
for themselves.

- **Max. concurrent chats**: the maximum number of conversations you can handle at the same time, from 1 to 20.
- **Alternative name**: an alias that customers see instead of your full name, for example when you do not want your
  name in the chat.
- **Avatar**: shows your avatar next to your name for customers. It is only available after you uploaded an avatar in
  your personal settings.
- **Topics**: the chat entry points that your admin sets up, for example one per website or language. Visitors do not
  choose a topic; the page they open the widget on belongs to one. Switch on the topics you accept chats for. Each
  topic has its own **Welcome messages**, and Zammad sends one of them at random when you accept a chat. They are
  optional; without one the customer gets no automatic greeting.

`Submit` applies the changes, `Cancel & go back` discards them.

![Screenshot shows the chat settings flyout with the topics and their welcome messages](/screenshots/generated/documentation/use/guide-chat/chat-settings.png)

## Waiting customers

The three counters above the chat panels summarize the current state: **Waiting customers**, **Active chat sessions**
and **Active agents**. The number next to **Customer Chat** in the navigation adds up waiting customers and unread
messages, so you see from every page that something needs your attention.

Click **Waiting customers** to take the next customer in the queue. The info icon next to it lists everyone who waits,
oldest first, with the time they started waiting. A transferred chat also names the agent who passed it on. Where a
GeoIP service is configured, the row shows the location of the customer as well.

Without an open chat, the page offers `Accept chat` as well. If you handle several topics, each topic in the
list has its own `Accept next`.

When you reached your **Max. concurrent chats**, Zammad tells you so and accepts no more chats for you.

![Screenshot shows the waiting customers popover with a queued customer](/screenshots/generated/documentation/use/guide-chat/chat-waiting.png)

## Chatting with a customer

Every accepted chat gets its own panel on the chat page. You can have as many panels as your maximum allows and move
between them without losing the others.

The conversation works like a ticket article: write your message, paste images into it or start a text module with
`::` or a knowledge base answer with `??`. Zammad shows when the customer is typing and marks messages you
have not read yet in the navigation badge.

`Disconnect` ends the conversation and asks for confirmation. The customer sees in the widget that the chat was
closed and by whom. The conversation stays on the page afterwards, so you can read it and turn it into a ticket.

![Screenshot shows the chat workspace with an open conversation, the three counters and the settings entry](/screenshots/generated/documentation/use/guide-chat/chat-page.png)

## Chat details

Click the title of a chat to rename the conversation. The ::a:: menu next to it offers:

- **Manage chat tags**: tags work like ticket tags. They help you find the conversation in the search and are taken
  over by a ticket you create from the chat.
- **Transfer to another topic**: hands the conversation over to another topic, where an agent of that topic takes it.
  The action is available for your own conversations that are still running.
- **Show meta data**: when the conversation started, its IP address and, where available, location and DNS name.

The icon in the header shows the state of the conversation: Waiting, Online, Disconnected or Closed.

## Turn a chat into a ticket

Once the conversation has ended, `Turn chat into a ticket` appears at the bottom of the chat. The same action is in
the ::a:: menu, which also offers it while the conversation is still running.

It opens the ticket create screen for that chat. Zammad sets the title to **Chat from** plus the start time and the
body to a link to the conversation, not its messages. The chat tags become ticket tags. The chat does not fill in a
customer, so choose one in the form. You need permission to create tickets in at least one group; without it the
action is disabled. A conversation you transferred to another topic is not offered for a ticket because it goes on
with the other agent.

![Screenshot shows a closed chat window with the ticket button in the footer](/screenshots/generated/documentation/use/guide-chat/chat-ticket.png)

## Find chats and their tickets later

The [search](/en/documentation/use/guides/search) also covers chat sessions. Search for something from the
conversation and Zammad lists the matching sessions; opening one shows the conversation. In the detailed search,
switch the **Search entity** selector to **Chat session**.

The same search finds the ticket you created from a chat: its title starts with **Chat from** and it carries the chat
tags. The link in its body leads back to the conversation.
