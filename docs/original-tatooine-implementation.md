# Original Tatooine rules

This module targets Original rules version 40 only. The shared catalog contains 90 ordinary Tatooine cards. Alternate-image printings in the upstream source are not additional catalog cards and are excluded from the implementation count.

`OriginalTatooineImplemented` is an explicit allowlist; importing a card never certifies it. Run `node tests/original-tatooine-coverage.mjs` for the current implemented count and exact remaining IDs and printed clauses. `v3/data/original-tatooine-explanations.json` supplies German explanations for certified cards.

## Podracing

The original [Tatooine expansion rules](https://res.starwarsccg.org/rules/tatooinerules.pdf) establish free deployment without presence, visible ordered stacks, selection of a Podracer before drawing, multiple distinct racers, and the one-Force payment before stacking on a damaged Podracer. The [Players Committee advanced rulebook](https://res.starwarsccg.org/rules/SWCCG_2023_AdvancedRulebook.pdf) supplies the subsequent race-destiny clarifications. The public card source is pinned to `65cd150d20634447a5499d763ac324436158c7a8`.

`state.originalPodrace` stores each physical Podracer once in `pods[].card`, with its physical race destiny in `pods[].stack[].card`. Players without a Podracer use `generic.Light` or `generic.Dark`. Race cards are outside current Life Force. No Podracer uses the external defensive-shield zone. Array order runs bottom to top. Exchanged destiny returns to its actual owner.

Normal draw responses remain available. Once stacked, a race destiny uses its printed value rather than temporary destiny-draw modifiers; R2-D2 retains its selected value. Racer bonuses apply to each card. Anakin's ordinary two draws allow a stack/discard decision after each reveal; catch-up draws reveal all three before choosing exactly two. Each player receives one draw allowance per Dark control phase, regardless of Podracer count.

Victory requires a total strictly over 24 and strictly above the opponent's highest total, during a move phase. The Arena stays closed through retrieval and Force loss, then stacks return to owners' Used Piles and Podracers go to owners' Lost Piles. Watto's Box adds five to both the retrieval and loss. A finish cannot restart the race.

## Duels and shared contracts

For Original games, `ccEpicDuel` honors cancellation at `cloudCityDuelBegin` before drawing. The duel carries `original: true`, `participants`, `extra`, `bonuses`, and `redrawUsed`.

`origTatDuelResult(frame, duel, winner, loser, resolve)` opens `cloudCityDuelResult` while both participants remain on the table and before Force loss or removal. A response may set `cancelled` and `returnInterrupt`. Source-character duels never discard their source as an Interrupt. Other formats retain the previous duel implementation.

Shared core hooks required by this module are `origTatLandspeed(card)` for Watto and `origRaceArenaClosed(slot)` for battleground determination. The module supplies normal `origProviders`, `origResponses`, `origTiming` and `origContinuousProviders` actions. Empty-Reserve verification uses the shared `originalReserveVerified` response.

## Verification

The focused test file covers physical deployment, stack order, per-card bonuses, thresholds and ties, one race per game, damage and repair, multi-racer totals, owner-correct cleanup, real two-card Anakin draws, serialized race state, old-format gating, unit modifiers, source-card cycling, Jedi interrupt responses, Reserve verification, and cancellation before duel losses. It also exercises actual hand-Interrupt announcement and settlement, starting setup, race substitution, capture instead of forfeit, capped borrowing of physical opponent Force cards, Bunker destruction, aggregate-Ability suppression, blanked companion identities, and paying a lightsaber cost before cancellation. A Reflections III integration test checks the combined duel cancellation wrappers for duplicate source loss.

All 90 shared-catalog Tatooine IDs have explicit implementations and German explanations. The coverage helper checks catalog membership and explanation coverage and must report 90 implemented, 90 explained, and no remaining IDs.

Race substitutions use an `origBeforeRaceDestiny` response and the ordinary hand-Interrupt play pipeline. Original starting Interrupts ask the ordinary Effect deployment engine for legal free choices. Maul and Quietly Observing contribute through `origAbilityOverrides`; they never change a character's individual Ability or defense value. If The Trace Was Correct exposes selected borrowing through `origTatBorrowCredit` and transfers actual opponent Force cards to that opponent's Used Pile, with a durable three-card turn allowance. Physical source cards and stacks retain their instance IDs.

Cross-set race retrieval extensions register with `origRaceRetrievers`; race stacking emits `origRaceStacked` only after physical placement. Reflections III can alter the race loss using `origR3PodraceLoss` and offer combat-card substitution through `origR3DuelDestiny`. These callbacks preserve normal race cleanup and duel result timing.

This subtask makes no V2 edits, reads no private Premiere review files, and performs no git publication or deployment.
