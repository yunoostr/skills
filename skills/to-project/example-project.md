# Loan renewals

**Summary**: Readers renew a loan themselves from "My loans", once, for 14 more days, unless someone reserved the book.

## Goal

Today a reader who wants to keep a book longer has to come back to the desk or call the library. This project lets readers renew a loan from "My loans" in the app, and reminds them three days before the due date so they can do it in time.

## What we expect

**Renewal rules (server)**
- A loan can be renewed once, for 14 days counted from the current due date.
- A loan can't be renewed when another reader has reserved the book, or once it is overdue.
- The server computes the new date, including when the library is closed that day.

**"My loans" screen**
- Each active loan has a "Renew" button next to its due date, disabled with a reason when the rules forbid it.
- Renewing goes through a confirmation that shows the old and the new date.

**Reminder email**
- Three days before the due date, the reader gets an email with the book, the date, and a link straight to "My loans".

## Acceptance criteria

- [ ] A reader renews an eligible loan from "My loans" and sees the new due date, 14 days later.
- [ ] A second renewal of the same loan is refused, with "Already renewed once".
- [ ] A reserved or overdue loan can't be renewed, and the screen says why.
- [ ] The reminder email arrives three days before the due date and its link opens "My loans".

## Out of scope

- Renewals at the desk: the librarians' tool doesn't change.
- Push notifications: planned in the "Notifications" project.
- Fines for late returns.

## Depends on

- "Reader accounts", for the signed-in "My loans" screen.

---

# Milestones

## M1: Renewal rules on the server

### Context
The rules decide what the screen may offer, so they come first and can be tested without any UI.

### What we want to do
An endpoint that renews a loan, or refuses with a precise reason, and the loan fields the screen needs to show each state.

### In scope
- The renew endpoint, its error codes, and the `renewed_at` column on loans.
- The new due date when the library is closed that day.

### Out of scope
- Any screen.

### Watch out for
- A reservation can land between the screen loading and the reader confirming: the endpoint has the final word.

## M2: Renew from "My loans"

### Context
With M1 live, the app can offer the button and trust the server's answer.

### What we want to do
The "Renew" button, its disabled states, the confirmation, and the reminder email.

### In scope
- The button and confirmation on "My loans", on mobile and desktop.
- The reminder email three days before the due date.

### Out of scope
- Push notifications.

### Watch out for
- The email link must open "My loans" signed in, or land on sign-in and come back to it.
