---
title: Keyboard shortcuts
order: 8
---

# Keyboard shortcuts

The desktop view of Zammad supports keyboard shortcuts for experienced users. They save you the detour to the mouse,
e.g. when you want to jump to the search, open a new article or format a text.

Some shortcuts work anywhere in Zammad, others only in a specific place, e.g. in a list, in the ticket detail view or
while you are composing a text.

## Open the shortcut overview

Press [[?]] to open an overview of all shortcuts available to you. You can also open it from the
[avatar menu](personal-settings#avatar-menu) in the bottom left corner by selecting **Keyboard shortcuts**.

![Screenshot shows the avatar menu in the bottom left corner with the entry Keyboard shortcuts](/screenshots/generated/documentation/use/user-profile/avatar-menu.png)

The overview hides a shortcut if it requires a permission you don't have or if the feature it belongs to is turned
off, e.g. the dashboard. While the shortcuts are switched off, the list stays visible, greyed out.

## Settings

You can find two toggles at the top of the overview:

- **Enable keyboard shortcuts**: turns the shortcuts off, e.g. if they interfere with another tool. The keys of the
  editor and of the lists keep working, because the editor and the lists handle them themselves. The option is turned
  on by default.
- **Show shortcut hints when possible**: shows the keys next to the matching entry in tooltips and menus, e.g. in the
  notifications tooltip or in the avatar menu. It is turned off by default.

Both settings are stored in your browser, not in your user profile. They apply to every account you use in this
browser and get lost when you clear your browser data.

## Navigation

### Used anywhere

| Shortcut              | Function                                                    |
|-----------------------|-------------------------------------------------------------|
| [[h]]                 | Open the dashboard (only if it is enabled)                  |
| [[o]]                 | Open the overviews                                          |
| [[s]]                 | Jump to the search                                          |
| [[a]]                 | Open the notifications                                      |
| [[n]]                 | Create a new ticket                                         |
| [[u]]                 | Open the avatar menu                                        |
| [[?]]                 | Open the shortcut overview                                  |
| [[shift]] [[l]]       | Log out                                                     |
| [[shift]] [[w]]       | Close the current tab in the taskbar                        |
| [[shift]] [[→]]       | Switch to the next tab in the taskbar                       |
| [[shift]] [[←]]       | Switch to the previous tab in the taskbar                   |
| [[ctrl]] [[enter]]    | Confirm or submit a dialog (on macOS also [[cmd]] [[enter]]) |

### Used in lists (views and results)

The lists are the ticket overviews, the search results, the chat results and the answers of a knowledge base.

The arrow keys work once an entry of the list has the focus. In the ticket overviews and the search results they also
reach the list while nothing else has the focus. Outside a list, [[↑]] and [[↓]] scroll the page as usual, and in a
ticket [[←]] and [[→]] move through the articles.

| Shortcut      | Function                                                                        |
|---------------|---------------------------------------------------------------------------------|
| [[↑]] / [[↓]] | Switch to the previous/next entry                                               |
| [[←]] / [[→]] | Switch between the overview list and the tickets (only in the ticket overviews) |
| [[enter]]     | Open the entry                                                                  |

### Used in object views

The object views are the ticket detail view, a user and organization detail page, and a knowledge base answer. The
number of a ticket is for example `Ticket#50071`. Press the key several times in a row to copy more of the object. The
other objects have no number, so their first press copies nothing.

| Shortcut          | Function                                                          |
|-------------------|-------------------------------------------------------------------|
| [[.]]             | Copy the number of the current object to the clipboard            |
| [[.]] [[.]]       | Copy the number and the title                                     |
| [[.]] [[.]] [[.]] | Copy the number and the title with the URL of the object          |

## Appearance

Press [[d]] to switch between light and dark mode. Pressing it again returns to the appearance you had before, e.g.
the automatic mode which follows your operating system.

## Tickets

### Used when viewing a ticket

The following shortcuts only work as long as no input field has the focus.

| Shortcut        | Function                                                                                         |
|-----------------|--------------------------------------------------------------------------------------------------|
| [[x]]           | Open the editor for a note                                                                       |
| [[r]]           | Reply to the last communication article (a follow-up if an agent wrote it)                       |
| [[i]]           | Switch the article you are composing between internal and public visibility                      |
| [[shift]] [[c]] | Update the ticket as closed (the tab closes or stays open as set in your ticket update behavior) |
| [[←]] / [[→]]   | Navigate through the articles                                                                    |

### Used when composing a ticket article

Type the characters shown below in the editor. They open a list to search for the text module, the knowledge base
answer or the user:

| Shortcut        | Function                                |
|-----------------|-----------------------------------------|
| [[:]][[:]]      | Insert a text module                    |
| [[?]][[?]]      | Insert a knowledge base answer          |
| [[@]][[@]]      | Mention a user                          |

## Text editing

The editor supports the shortcuts of common text tools. The formatting shortcuts format the selected text or, if
nothing is selected, the text you type afterwards. Press the same shortcut again to return to plain text.

### Formatting and clipboard

| Shortcut                | Function                                    |
|-------------------------|---------------------------------------------|
| [[ctrl]] [[u]]          | Format as <u>underlined</u>                 |
| [[ctrl]] [[b]]          | Format as **bold**                          |
| [[ctrl]] [[i]]          | Format as _italic_                          |
| [[ctrl]] [[s]]          | Format as ~~strikethrough~~                 |
| [[ctrl]] [[v]]          | Paste from the clipboard                    |
| [[ctrl]] [[shift]] [[v]] | Paste from the clipboard as plain text     |

On macOS, use [[cmd]] instead of [[ctrl]], e.g. [[cmd]] [[b]] for bold.

### Structure and clean-up

| Shortcut                  | Function                                |
|---------------------------|-----------------------------------------|
| [[ctrl]] [[shift]] [[f]]  | Remove the formatting of the selection  |
| [[ctrl]] [[shift]] [[y]]  | Remove the formatting of the whole text |
| [[ctrl]] [[shift]] [[x]]  | Remove a hyperlink                      |
| [[ctrl]] [[shift]] [[z]]  | Insert a horizontal rule                |
| [[ctrl]] [[shift]] [[l]]  | Format as unordered list                |
| [[ctrl]] [[shift]] [[k]]  | Format as ordered list                  |
| [[ctrl]] [[shift]] [[1]]  | Format as H1 heading                    |
| [[ctrl]] [[shift]] [[2]]  | Format as H2 heading                    |
| [[ctrl]] [[shift]] [[3]]  | Format as H3 heading                    |

On macOS, use [[ctrl]] [[option]] instead of [[ctrl]] [[shift]], e.g. [[ctrl]] [[option]] [[f]].
