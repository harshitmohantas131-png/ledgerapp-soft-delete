# LedgerApp Pre-Refactor Audit

## Hard Delete Audit

### 1. users.js

- **File:** routes/users.js
- **Query:** DELETE FROM users WHERE id = $1
- **Table:** users

**Impact**

Deleting a user permanently removes the user record.

Because the accounts table uses ON DELETE CASCADE, deleting a user also permanently deletes all of their accounts and every transaction associated with those accounts.

This removes the complete financial history of the customer.

---

### 2. accounts.js

- **File:** routes/accounts.js
- **Query:** DELETE FROM accounts WHERE id = $1
- **Table:** accounts

**Impact**

Deleting an account permanently removes the account.

All related transactions are also permanently deleted because of the ON DELETE CASCADE relationship.

No audit trail remains.

---

### 3. transactions.js

- **File:** routes/transactions.js
- **Query:** DELETE FROM transactions WHERE id = $1
- **Table:** transactions

**Impact**

Deleting a transaction permanently erases financial records.

The application cannot recover deleted transactions or prove historical activity.

---

## Tables Requiring Soft Delete

The following tables require a deleted_at column:

- users
- accounts
- transactions

---

## Tables Excluded

None.

All three tables contain important business records that should be retained for auditing and compliance.