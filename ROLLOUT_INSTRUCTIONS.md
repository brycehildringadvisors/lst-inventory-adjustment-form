# Month-End Inventory Adjustment Form — rollout instructions

Drafted for Eli, who asked (8/19) for an instructional message aimed at district
managers and store managers. Revised after the 8/19 working session with Mickey,
which changed several assumptions — see "What the working session changed" below.

Four pieces:

1. **Before you send anything** — one prerequisite that decides who these go to.
2. **Message A** — to district managers.
3. **Message B** — to store managers (DMs forward this one).
4. **For Eli / the office** — what arrives and what to do with it.

Anything in `[BRACKETS]` needs a decision first. Open items are at the bottom.

---

## What the working session changed

Three things came out of the call with Mickey that the email thread did not cover,
and they matter more than the wording of any of these messages:

- **Store internet access is locked down by PBT corporate.** Stores can only reach
  whitelisted vendors. Nobody has confirmed the form's URL is reachable from a store
  computer. **This decides whether Message B goes to stores at all** — see the
  prerequisite below.
- **The form does not, and must not, change inventory.** Stores are blocked from
  updating their own inventory on purpose: it is a theft control. The form is a
  *report* that Eli keys into SunLync, exactly like the PDF it replaces. That is the
  direct answer to Eli's "are we losing any safeguards" question — no, provided the
  DM stays copied on every submission, which is the other half of the control.
- **Routing is Eli first, DM copied.** Not a shared mailbox. The DM copy is the
  visibility that lets them spot a store with unexplained or repeated adjustments —
  e.g. a store that is not receiving shipments into inventory.

---

## 0. Before you send anything

**Confirm a store computer can actually open the form.**

Ask one store manager to open
`https://brycehildringadvisors.github.io/lst-inventory-adjustment-form/` on the store
computer and report what they see.

- **It loads** → send Message A and Message B as written. Stores fill out the form.
- **It is blocked** → either request a corporate whitelist for that URL (lead time
  unknown, likely longer than this month-end), or run the fallback: stores keep using
  the PDF this cycle and the office enters the form on their behalf while the
  whitelist is pending. Send Message A only, and tell the DMs why.

Do not send Message B until this is confirmed. Telling 40 store managers to bookmark
a link they cannot open is a bad first impression for the whole workstream.

---

## Message A — to District Managers

**Subject:** New month-end inventory adjustment form — [MONTH] close

Team,

Starting with the **[MONTH] month-end count**, stores will submit inventory
adjustments through a web form instead of the printed packet:

**https://brycehildringadvisors.github.io/lst-inventory-adjustment-form/**

**What does not change**
Nothing about who touches inventory. Stores still cannot update their own inventory
in SunLync — the form is a report, exactly like the PDF it replaces. Eli still keys
the adjustments. You are still copied on every submission from your stores, and that
review is still the control. If anything, you will see it sooner and in a cleaner
format.

**What changes for your stores**
- They enter only the products that are **off**, instead of working through the full
  product list to find the handful that moved.
- Every adjustment now **requires a reason** (Damage, Stolen, Expired, Missold, Lost,
  Transferred, Other). On the paper form the reason was often left blank — it is now
  required. That is the one real process change; please set the expectation.
- Transfers require a **From** and **To** store, which the paper form did not capture.

**What changes for you**
- Submissions arrive as a readable summary plus a data file, so adjustments can be
  totaled by store, product, and reason instead of read off 40 separate PDFs. A store
  that is not receiving shipments into inventory, or the same product shrinking every
  month, becomes visible instead of buried.
- Anything dated after the **25th** is flagged as late on the submission itself.

**What I need from you**
Before we retire the paper form, tell me if there is anything on it you rely on that
this does not capture — a field, a signature, an approval step, or any check you use
to catch a bad count. I would rather add it now than discover it in November. Please
send comments by **[DATE]**.

Instructions for your store managers are below — please forward.

Thanks,
[NAME]

---

## Message B — to Store Managers (forward this)

**Subject:** How to submit your month-end inventory adjustments (new form)

Starting with the **[MONTH] count**, submit your inventory adjustments here instead of
the paper packet:

**https://brycehildringadvisors.github.io/lst-inventory-adjustment-form/**

Bookmark it. Nothing to install and no login.

**This does not change your inventory.** It replaces the paper form only. Eli still
makes the adjustments in SunLync, and your DM still sees everything you send. Your
on-hand numbers will not move the moment you hit submit.

### Before you start
Do your physical count as you do today, with your SunLync on-hand numbers in front of
you. **You only enter products where your count does not match the system.** If a
product matched, it does not go on the form.

⚠️ **Finish in one sitting.** The form does not save a draft — if you close the tab,
your entries are gone. Count first, then sit down and enter.

### Step 1 — Fill in the top section
- **Employee Completing Form** — your name.
- **Store Market / Number** — [use the exact format `AUS001`, `SAT004`, `BOI002` —
  market prefix plus three digits. Not `001`, not `Austin 1`.] The same format every
  month is what lets Eli group submissions by market.
- **Date** — the date you completed the count. **Submit by the 25th.** A later date
  turns the banner red and marks the submission late.

### Step 2 — Add a line for each product that is off
Type part of the product name into the search box, then click it (or press Enter) to
add a row. Partial words work — "emerald bronz" finds "Emerald - DHA Bronzer."

If a product is not in the list, click **+ Write-in product** and type the name exactly
as it appears in SunLync.

Searching for a product already on your form jumps to that row rather than adding a
second one. Do not create two rows for the same product — combine them into one.

### Step 3 — Fill in each row
**Adjustment** — the difference, as **counted minus system**:

| Situation | You enter | Form shows |
|---|---|---|
| System says 10, you counted 7 | `-3` | **out** |
| System says 10, you counted 12 | `+2` | **in** |

Enter the **difference, not the count on hand.** This is the mistake to watch for.

**Notation (reason)** — required on every line:

| Reason | Use it when |
|---|---|
| **Damage** | Broken, crushed, leaked, damaged in shipment |
| **Stolen** | Known or suspected theft |
| **Expired** | Pulled for expiration date |
| **Missold** | Rung up as the wrong product / wrong item handed out |
| **Transferred** | Product moved to or from another store |
| **Lost** | Unaccounted for, no known cause |
| **Other** | Nothing above fits — **explain it in the Note box** |

Use **Lost** only when you genuinely do not know. If you know it broke, it is Damage.
The reason determines how the adjustment is booked, so accuracy matters.

**Transfer FROM / TO** — appears only when you pick Transferred. Enter both stores,
and make sure the other store's submission shows the matching opposite entry.

**Note (optional)** — anything the dropdown does not cover. Expected whenever you pick
"Other."

Click the **×** at the right of a row to delete it.

### Step 4 — Review & Submit
Click **Review & Submit**. The form checks your work and lists anything missing in red
— a blank reason, a zero adjustment, a transfer with no From/To, the same product
entered twice. Fix those and click again.

When it passes you get a summary window. From there:

1. Click **Download JSON** and **Download CSV** — both land in your Downloads folder.
2. Click **Open email draft** — this opens an email with the summary already written in.
3. **Address it to [ELI'S EMAIL], copy [YOUR DISTRICT MANAGER], and attach both files.**
4. Send.

**Your submission is not complete until that email is sent.** The form prepares
everything; you send it.

If the email draft does not open, click **Copy summary**, paste it into a new email to
[ELI'S EMAIL] with your DM copied, attach the two files, and send.

### Quick recap
1. Count → open the form → name, store number, date
2. Add **only** the products that are off
3. Difference (counted − system), reason, transfer stores if applicable
4. Review & Submit → download both files → email to Eli, copy your DM, by the **25th**

Product missing from the list, or any question — [contact].

---

## For Eli / the office

**What arrives per store:** an email with a readable summary in the body and two
attachments — a CSV and a JSON file with the same content. Only non-zero rows are
included, so a store with three discrepancies sends three lines, not a full product
list.

**What it is good for today**
- No handwriting or format interpretation, and no blank reason codes.
- Each submission is already in "product / adjustment / reason" order, so it can be
  keyed straight down the list for that store.
- The reason is captured as a structured value, so it can drive the SunLync
  transaction type once that mapping is confirmed.

**What it does not do yet**
It is still **one submission per store**. Keying a market still means working through
each store's submission in turn. The next build step is a market roll-up that takes
all the submissions for a market and produces one ordered list — so an Austin SunLync
session can be keyed top to bottom without opening 15 separate emails. That is where
the remaining time goes, and it is the priority after this form is live.

**Before wiring any automation:** confirm the SunLync transaction-type names. The
current notation → transaction type mapping (Damage → `damage`, Transferred →
`transfer`, everything else → `audit in`/`audit out` by sign) is a proposal, not
verified against SunLync.

---

## Open items before this goes out

1. **Store access to the URL** — the prerequisite above. Decides the audience.
2. **Eli's email address and the DM roster** for the CC. The email draft currently
   opens with **no recipient** (`app.js`, `openMailto`). Best fix is a DM dropdown on
   the form that sets the CC automatically, as Mickey suggested — the store picks
   their DM and cannot mis-address it.
3. **Store dropdown.** The Store Market / Number field is free text today
   (`window.STORE_LIST` in `catalog.js` is empty), and Mickey confirmed stores already
   get this wrong on paper — `001` instead of `AUS001`. The full store list is now
   known from the labor workbook (AUS, BOI, SAT, SLC — 42 stores); populating it turns
   the field into a dropdown and removes the error class entirely. **Do this before
   rollout.**
4. **Month, and parallel run.** Confirm the first live month and whether stores run
   paper and web together for one cycle. Forms are due by the 25th, so this month-end
   is likely too close for a full switch.
5. **Product catalog maintenance.** Corporate refreshes the mix roughly Nov–Feb.
   Editing `catalog.js` works but requires a developer; the agreed direction is a small
   admin page for products, reasons, and stores. Not needed for the first cycle,
   needed before the November refresh.
6. **SunLync transaction types** — unverified, see above.
7. **No draft saving.** Called out as a warning in Message B. If stores enter over a
   long count, save-and-resume is a small change worth making.
