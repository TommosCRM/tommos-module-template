---
title: Give your module to a workspace
description: Push a tag, give the link and the tag to the owner, and what the owner sees: the check, the secrets, the schedule, Trial and Live.
---

## Push a tag

When the check passes, push a tag of the version:

```sh
git tag v0.1.0
git push origin v0.1.0
```

Tommos reads a public repository on GitHub, of any owner, by its link and its tag. A private repository cannot be
read yet: make it public, or give the owner a zip of the module.

## Give the link to the owner

Give the owner of the workspace, or an admin, two things: the link to your repository and the tag, such as
`https://github.com/your-name/your-module` and `v0.1.0`. Only the owner or an admin can add a module.

## What the owner sees

1. **Settings, Scouts**, and **New scout**: its form shows the link to the reference module, and adds a scout by a link
   and a tag, or by a zip.
2. Tommos checks the module at once, in about a minute. It is added only when every [check](check.md) passes. Each
   failed check is said in words, with its name: give those words to the developer.
3. The owner fills the secrets the manifest names and sets the schedule: every hour, 6 hours, 12 hours, day or week,
   from a time of day in London.
4. The scout is in **Trial**. It runs on its schedule, and its records go to the trial lane only.
5. After its first runs, the trial report shows the runs that failed, the records that failed the contract, the same
   records again, the links that do not open, how fresh the records are, and for bids, how many the triage of Tommo
   Bids sorts «Ours». For a module that asks a model, it shows the cost of a run and of a month.
6. The owner moves it to **Live**. Its bids go through the door of bids; its companies go onto the board
   **Prospecting**.

## A new version

Push a new tag, and give it to the owner. Tommos runs the same check before the new version replaces the one that
runs; the scout keeps its state, its schedule, its secrets and its cursor. Tommos says when a module takes an old
version of the tools.

## The watch

A scout in **Live** that fails, or finds nothing, on three runs in a row is told to the owners the same day. A scout
whose records fail their contract on more than half of a run of ten or more goes back to **Trial** by itself, and the
owners are told.
