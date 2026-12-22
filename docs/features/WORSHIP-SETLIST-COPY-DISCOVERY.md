# Worship Setlist Copy — Product Discovery

Status: Format approved. Implemented locally; awaiting review and release.

Release branch: `release/worship-setlist-copy`

## Clarified concern

The product owner assigned Praise and Worship leaders before entering songs.
Copy Setlist produced no useful text to paste into Messenger.

## Current behavior

The existing spec copies entered songs and available details in Praise-then-Worship order.
The formatter returns an empty string for all-open slots. Leader assignments are excluded.
The handler attempts to write that empty string.

## Approved copy contract

Copy the selected service's saved planning information as plain text. Include the
service type and date, then Praise and Worship sections with the assigned leader and
entered songs in displayed order. Use “To be assigned” for missing leaders and
“Songs pending” for sections with no songs. If a section has one song, list it once
and omit the unused slot. Include a key and YouTube URL only when available.

### State coverage

The same rules apply independently to each section.

| Leader     | Songs      | Section output                    |
| ---------- | ---------- | --------------------------------- |
| Assigned   | None       | Leader name and Songs pending     |
| Unassigned | None       | To be assigned and Songs pending  |
| Assigned   | One or two | Leader name and numbered songs    |
| Unassigned | One or two | To be assigned and numbered songs |

This covers every combination across the two sections. For each song, output the
title alone, title and key, title and link, or title with both. Never invent missing data.
Renumber songs in displayed order after a swap. Copy only the selected service, using
its custom label when applicable. Exclude internal IDs, admin history and draft inputs.

### Empty and failure states

When neither section has a leader or song, disable Copy with an explanation.
When at least one exists, enable copying. Use saved data; if a save is in progress,
wait for it to finish. Report clipboard failure and offer selectable text for manual copy.
Never indicate success for an empty string or copy sample data as a real service.

## Verification

Formatter and page tests cover leaders without songs, partial sections, optional
details, reordered songs, empty setlists and clipboard failure. The shared editor uses the selected service type and custom label when available.

## Boundaries

The product owner approved the copy format and implementation. No deployment was approved.
