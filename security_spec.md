# PRIMUM TRADE Security Specification

## 1. Data Invariants
- Users may only read and write their own private profile (`/users/{userId}`) and subcollections (`holdings`, `transactions`, `watchlist`, `notifications`, `learningProgress`, `quizResults`).
- Public leaderboard (`/leaderboard/{userId}`) contains zero PII (no emails, phones, or addresses).
- Users cannot self-assign `role: "admin"`, modify `status`, or alter historical `transactions`.
- Admin privileges are verified strictly by Firestore Security Rules against `/admins/{uid}` or the runtime admin email **with `email_verified == true`**.
- All simulated balances remain bounded (`0 <= virtualBalance <= 10,000,000`) and all holdings quantities remain strictly positive (`> 0`).
- All document IDs are strictly validated with `^[a-zA-Z0-9_\-]+$` (length `<= 128`).
- All `createdAt` and `updatedAt` timestamps must match `request.time`.

## 2. The Dirty Dozen Malicious Payloads (All Must Fail with PERMISSION_DENIED)
1. **Self-Admin Promotion**: `POST /users/{uid}` with `{ role: "admin" }`.
2. **Email Spoof Admin**: Access `/admins` with `email: "shabazkhan233tt@gmail.com"` and `email_verified: false`.
3. **Cross-User PII Read**: User A reads `/users/{userB}`.
4. **Cross-User Trade Forgery**: User A writes `/users/{userB}/transactions/tx1`.
5. **Shadow Ghost Field**: Update `/users/{uid}` with `{ displayName: "Hack", isVerified: true }`.
6. **Negative Virtual Balance**: Update `/users/{uid}` with `{ virtualBalance: -5000 }`.
7. **Ledger Tampering**: Update or delete `/users/{uid}/transactions/tx1`.
8. **Forged Timestamp**: Create transaction with client-supplied `createdAt: "2020-01-01T00:00:00Z"`.
9. **ID Poisoning**: Create watchlist doc with 500-char ID or invalid characters (`../admin`).
10. **Non-Admin Market Manipulation**: Regular user updates `/stocks/TCS` price to `0.01`.
11. **Non-Admin Announcement Broadcast**: Regular user creates `/announcements/spam`.
12. **Unbounded Array Bomb**: Update `/users/{uid}/learningProgress/basics` with 1000 items in `completedLessons`.
