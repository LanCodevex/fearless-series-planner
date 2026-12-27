# Task 10: The series plan

Status: done (2026-12-26). On 2026-12-27 it got an explanation of why it does not start at game 1; see "Added later".

## Goal
The page so far answers "what is left before this game". The plan answers "what do we use in each remaining game, and what do we save".
The coach makes the plan. The tool only points out facts.

## What to do
- It sits below the player list on the main page and is called `Series plan`. One team at a time: Cloud9's side by default, with a switch to the other team.
- Five rows for the five roles, and a column for each game from this one to the last. Before game 4 that is games 4 and 5; before game 1, all five.
- Placing a champion: click an empty place and choose from the player's champions, shown with games and last date. For any other champion, type its name below the portraits. Click again to change or remove it. No dragging, because that is hard on a phone.
- One main pick and one backup in each place (the author's decision, 2026-12-26). The backup only appears after the main pick, so that empty places do not look unfinished.
- Beside each player: how many regular champions are left after the plan.
- The plan is kept in the address. It survives a refresh, and copying the link shares it. There is a `Clear plan` button.

## What it points out (only facts)

| Case | Note |
|---|---|
| Used in an earlier game | Cannot be placed; says which game and team used it |
| The same champion as main pick in two places | Red, and names the other game |
| Main pick in one place, backup in another | Only noted, not red, because a backup may never be used |
| Banned this game | Red; later games are not affected |
| Never used by the player, or only 1–2 times | Noted |
| Not played for over 3 months | The date is shaded, as in the list |
| The opposing player in the role also uses it regularly | Name and games, because it is gone if they pick it first |

## Not this time
- Automatic plans, champion advice, scores.
- Predicting the opponent's picks.
- Comparing two plans, printing.

## Numbers to check (October 3, before game 4, real bans loaded)
- Only the columns Game 4 and Game 5.
- Ezreal for Tactical: not possible; says Cloud9 used it in game 1.
- Bard for Vulcan in both games: both places red. In one game only: notes that Isles has used it in 5 games.
- Nocturne for Blaber: red in game 4, not red in game 5.
- Aphelios for Tactical: not on record. Ashe: only 1 game.
- Pantheon for Blaber: April 12 is shaded.
- The plan survives a refresh and a copied link, earlier numbers do not change, and phone width 390 needs no sideways scrolling.

## Changed after the review
- The number on the right means "left for the rest of the series". It does not take off this game's bans, so it can be higher than in the list above. The column title and the note say so.
- At zero, it lists the open champions "played 1–2 times".
- A planned champion that is marked as picked in the current game is only noted, not red.
- If both teams' plans use the same champion, each says so.
- Changing the series and coming back keeps the plan, and `Clear plan` can be undone.
- Typing or pressing Tab in the bottom panel no longer makes the page jump.

## Added later (2026-12-27)
The author opened the plan and did not understand why it showed only games 4 and 5. So:
- Beside the title, a sentence says which games are already played, and that `Before game` above changes the starting game. It is hidden before game 1.
- The own setup has no real match, so it only says `This plan starts at game 3` and has no grey columns.
- Narrow grey columns on the left show the champions really used in played games. They cannot be changed. If someone else played that game, the name is shown, such as `by Dhokla` (series 2911132, before game 3, LYON's top).
- When the author edits used champions, the grey columns still show the real record.
- At 900 pixels or less, the grey columns are hidden and only the sentence is shown.

## Still weak
- `Before game` is far from the plan, so you have to scroll up to see it.
- Five full games are long on a phone. Between 1000 and 1300 wide, the places are a little tight.
- Not checked: a real phone, Firefox, Safari, screen readers.
