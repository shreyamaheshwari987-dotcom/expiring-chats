# Expiring Chats

A working prototype of a feature I designed for WhatsApp: group chats that close for everyone when the trip is over.

It started as my ISE 164 (Computer and Human Interaction) project at SJSU. This version is coded, so you can type, pick any date, and skip ahead in time to watch a group end.

## Open it

Try it at [shreya-maheshwari.com/expiring-chats](https://www.shreya-maheshwari.com/expiring-chats), or read [the case study](https://www.shreya-maheshwari.com/projects/whatsapp-timed-groups).

To run it yourself, download the folder and double-click `index.html`. There's nothing to install.

## What works

- Make a group and give it an end date: a preset, a custom date, or an event's last day
- See the countdown in the chat list, the chat header, and Group info
- Skip ahead to the reminder, the day it closes, and the day it's removed
- Save every photo at once
- Change or remove the end date, end the group now, or restore it
- Switch phones to see what a member who isn't an admin gets
- Run the four usability test tasks with a tap counter and a timer

## What's in each file

| File | What it does |
|---|---|
| `index.html` | The page itself. Mostly empty boxes the code fills in. |
| `styles.css` | How it looks. Colors are at the very top. |
| `app.js` | How it behaves: dates, chats, screens, and taps. |
| `art.js` | The icons and illustrated photos. |

## Good to know

This is a student concept. It isn't made by or affiliated with WhatsApp or Meta, and it doesn't connect to real chats. The people, messages, and photos are made up.
