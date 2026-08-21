# Month-End Inventory Adjustment Form — rollout instructions

Draft for Eli (requested 8/19/26). Two pieces:

1. **Message A** — to district managers (context + what to watch for).
2. **Message B** — to store managers (the actual how-to; DMs forward this one).

Anything in `[BRACKETS]` needs a decision before sending — see "Open items" at the bottom.

---

## Message A — to District Managers

**Subject:** New month-end inventory adjustment form — rolling out for [MONTH] close

Team,

Starting with the **[MONTH] month-end count**, stores will submit inventory adjustments
through a web form instead of the 6-page printed PDF:

**https://brycehildringadvisors.github.io/lst-inventory-adjustment-form/**

**What changes for your stores**
- They only enter the products that are **off**. No more scanning ~270 lines to find the
  handful that moved.
- Every adjustment now **requires a reason** (Damage, Stolen, Expired, Missold, Lost,
  Transferred, Other). On the paper form the reason column was often left blank — it is
  now required. This is the one real process change; please set the expectation.
- Transfers require a **From** and **To** store, which the paper form did not capture.

**What changes for you**
- Submissions arrive as a clean, readable summary plus a data file, so adjustments can be
  totaled by store, product, and reason instead of re-keyed by hand. Shrink patterns
  (same product, same reason, month over month) become visible across all stores.
- Anything dated after the **25th** is automatically flagged as late on the submission
  itself — you no longer have to track that separately.

**What I need from you**
Before we retire the paper form, please look at the site and tell me if there is anything
on the current form you rely on that this does not capture — a signature line, an approval
step, a field, or any check you use to catch bad counts. I would rather add it now than
find out in November. Please send comments by **[DATE]**.

Full step-by-step instructions for your store managers are below — please forward.

Thanks,
[NAME]

---

## Message B — to Store Managers (forward this)

**Subject:** How to submit your month-end inventory adjustments (new form)

Starting with the **[MONTH] count**, submit your inventory adjustments here instead of the
paper packet:

**https://brycehildringadvisors.github.io/lst-inventory-adjustment-form/**

It works on a store computer, tablet, or phone — no login, nothing to install. Bookmark it.

### Before you start
Do your physical count as you do today and have your SunLync on-hand numbers in front of
you. **You only enter products where your count does not match the system.** If a product
matched, it does not go on the form.

⚠️ **Finish in one sitting.** The form does not save a draft — if you close the tab or the
computer sleeps, your entries are gone. Count first, then sit down and enter.

### Step 1 — Fill in the top section
- **Employee Completing Form** — your name.
- **Store Market / Number** — [enter it exactly as `MARKET + STORE #`, e.g. `North Dallas - 104`].
  Use the same format every month so the reports line up.
- **Date** — the date you completed the count. **Submit by the 25th.** A date after the 25th
  turns the banner red and marks the submission late.

### Step 2 — Add a line for each product that is off
Type part of the product name into the search box, then click it (or press Enter) to add a
row. Partial words work — "emerald bronz" finds "Emerald - DHA Bronzer."

If the product is not in the list, click **+ Write-in product** and type the name exactly as
it appears in SunLync.

Adding a product that is already on your form just jumps to that row — do not create a
second row for the same product. Combine it into one line.

### Step 3 — Fill in each row
**Adjustment** — the difference, as **counted minus system**:

| Situation | You enter | Form shows |
|---|---|---|
| System says 10, you counted 7 | `-3` | **out** |
| System says 10, you counted 12 | `+2` | **in** |

Enter the **difference, not the count on hand.** This is the most common mistake.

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
The reason drives how the adjustment is booked, so accuracy here matters.

**Transfer FROM / TO** — appears only when you pick Transferred. Enter both stores, and make
sure the other store's submission shows the matching opposite entry.

**Note (optional)** — anything the dropdown does not cover. Required in practice for "Other."

To delete a row, click the **×** on the right side of the row.

### Step 4 — Review & Submit
Click **Review & Submit**. The form checks your work and lists anything missing in red —
a blank reason, a zero adjustment, a transfer with no From/To, or the same product entered
twice. Fix those and click again.

When it passes, you get a summary window. From there:

1. Click **Download JSON** and **Download CSV** — both files land in your Downloads folder.
2. Click **Open email draft** — this opens an email with the full summary already written in.
3. **Address it to [INVENTORY@LONESTARMGT.COM] and attach both downloaded files.**
4. Send.

**Your submission is not complete until that email is sent.** The form does not send anything
by itself — it prepares everything for you, but you send it.

If the email draft does not open (some browsers block it), click **Copy summary**, paste it
into a new email to [INVENTORY@LONESTARMGT.COM], attach the two files, and send.

### Quick recap
1. Count → open the form → fill in name, store, date
2. Search and add **only** the products that are off
3. Difference (counted − system), reason, transfer stores if applicable
4. Review & Submit → download JSON + CSV → email both to [RECIPIENT] by the **25th**

Questions or a product missing from the list — [contact/method].

---

## Open items before this goes out

1. **Submission recipient.** The email draft opens with **no To: address** (`app.js`,
   `openMailto`). Decide the destination — a shared mailbox is better than a person — and
   fill in `[INVENTORY@LONESTARMGT.COM]` above. Worth hard-coding into the form so managers
   cannot mis-address it.
2. **Store Market / Number format.** Free-text today, so 40 stores will invent 40 formats and
   the roll-up will be a mess. Supply the real store list and it becomes a dropdown — drop it
   into `window.STORE_LIST` in `catalog.js`. Recommended before rollout, not after.
3. **Month.** Confirm the first live month and whether stores run paper + web in parallel for
   one cycle.
4. **Feedback deadline** for the DMs / Trevor review Eli mentioned.
5. **Safeguards question** (Eli's own point): the paper form's approval/signature step, if any,
   has no equivalent here. Worth asking Trevor directly rather than assuming.
6. **No draft saving.** Called out above as a warning. If managers are entering over a long
   count, adding save-and-resume is a small change and worth doing.
