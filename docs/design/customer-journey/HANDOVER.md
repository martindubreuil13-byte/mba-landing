# MBA customer journey: local proposal (ZOE-MBA-JOURNEY-20261226)

Status: design mock only. No application code changed, nothing committed, pushed or deployed.
Branch: `feat/customer-journey-design`, from `origin/main` 27de116.

Open `mock.html` in a browser. It sends nothing (no form action; a content policy blocks network loads).

## Proposed
- `/lets-talk`: compact hero; "Book a conversation" and "Send a message" side by side as the first choice.
  The five situations become one required field inside the message form. All values and messages are kept.
- `/transition`: the call to action repeats under the hero. Eight steps become three, with the same fields, options and server rules:
  1 employment (+ Other), experience, stage, timing; 2 motivation, help; 3 country, first name, last name, email, LinkedIn (optional).

## Found in code
- `TransitionExperience.tsx` shows only `j.error` ("Please check your answers.") and drops `fieldErrors` from
  `/api/programs/corporate-transition/apply`. The build should show each message on its field, open the step that holds it, and keep all answers.
- The LinkedIn rule requires `http(s)://`. The mock keeps the rule and shows the format in a placeholder.

## Decisions before building
1. Direct "Book" on `/lets-talk` allows booking with no inquiry first. `/book/complementary-session` is already a public page
   (no inquiry check in the page code), but this makes it far more prominent and may use more of the available slots.
2. `/transition` copy says the conversation is free for unemployed professionals from the LinkedIn initiative;
   the inquiry success screen and booking link offer it as complimentary with no such condition. Confirm the wording.
3. Production meeting-type settings (capacity, notice, hours) live in the database and were not checked.

## Not covered by the mock
`/lets-talk?program=<slug>` variant (leave as is), success and confirmation screens, community consent, spam trap,
attribution, analytics events, receipt restore. A build must preserve all of these.

## Next step
Review the mock and answer 1 and 2. Then implement in this branch with tests, and run the CI checks. None were run for this mock.
