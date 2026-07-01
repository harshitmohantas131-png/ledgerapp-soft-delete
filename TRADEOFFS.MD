# Soft Delete Trade-Off Analysis

## 1. When Soft Delete is Appropriate

Soft deletion is useful for LedgerApp because financial transactions and account records should not be permanently removed. If a user accidentally deletes an account or transaction, administrators can recover the information. It also preserves historical financial records for future audits.

Another important scenario is customer support. If a customer disputes a deleted transaction, support staff can still review the soft-deleted record and investigate the issue.

---

## 2. When Hard Delete is Appropriate

Hard deletion is still appropriate for temporary records such as login sessions, one-time verification codes, cache entries, or temporary tokens. These records do not represent permanent business data and keeping them would unnecessarily increase storage.

---

## 3. Compliance Scenario

Financial applications often require maintaining historical transaction records for regulatory audits and legal investigations.

Using soft deletion allows LedgerApp to retain deleted records while hiding them from normal users.

An administrator can query:

SELECT * FROM transactions
WHERE deleted_at IS NOT NULL;

to retrieve deleted financial records as evidence during an audit.

---

## Performance Analysis

As soft-deleted records accumulate, table size will continue to grow.

For example, if LedgerApp stores approximately 50,000 transactions per month, after one year the transactions table could contain over 600,000 rows, including deleted records.

Partial indexes on active records improve performance because PostgreSQL only indexes rows where deleted_at IS NULL.

Without these indexes, query performance would gradually decline once the tables reach several hundred thousand rows because every query would need to scan deleted records as well.