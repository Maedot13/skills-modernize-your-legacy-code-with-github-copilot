# COBOL Student Account System Documentation

## Overview
This documentation describes the COBOL programs in this repository that implement a simple student account management workflow.

The system is organized into three programs:
- `MainProgram` (menu and user interaction)
- `Operations` (business operations such as balance inquiry, credit, and debit)
- `DataProgram` (balance read/write storage layer)

## File Purposes

### `src/cobol/main.cob`
Program ID: `MainProgram`

Purpose:
- Entry point for the application.
- Displays the account management menu.
- Collects user choice and routes the request to the operations layer.

Key logic:
- Repeats until the user selects Exit.
- Calls `Operations` with one of the operation codes:
  - `TOTAL ` for balance inquiry
  - `CREDIT` for adding funds
  - `DEBIT ` for removing funds
- Handles invalid menu selections with a user-facing message.

### `src/cobol/operations.cob`
Program ID: `Operations`

Purpose:
- Implements account transaction behavior.
- Acts as the business-rule layer between UI (`MainProgram`) and data storage (`DataProgram`).

Key functions and flow:
- `TOTAL `:
  - Calls `DataProgram` with `READ`.
  - Displays current balance.
- `CREDIT`:
  - Accepts credit amount.
  - Reads current balance from `DataProgram`.
  - Adds amount to balance.
  - Persists updated balance with `WRITE`.
  - Displays new balance.
- `DEBIT `:
  - Accepts debit amount.
  - Reads current balance from `DataProgram`.
  - Verifies available funds before subtracting.
  - Writes updated balance when valid.
  - Displays insufficient funds message when invalid.

### `src/cobol/data.cob`
Program ID: `DataProgram`

Purpose:
- Provides a minimal storage abstraction for account balance.
- Maintains an in-memory value (`STORAGE-BALANCE`) and responds to operation requests.

Key functions:
- `READ`:
  - Copies internal `STORAGE-BALANCE` to passed `BALANCE` field.
- `WRITE`:
  - Copies passed `BALANCE` value into internal `STORAGE-BALANCE`.

## Student Account Business Rules
The current implementation enforces the following business rules:

1. A student account has a single balance value represented as `PIC 9(6)V99` (up to 6 digits plus 2 decimals).
2. Initial balance starts at `1000.00` in storage.
3. Credits increase balance by the entered amount.
4. Debits are allowed only when `current balance >= debit amount`.
5. If funds are insufficient for a debit, the balance is unchanged and an error message is shown.
6. Only defined operation codes are processed (`TOTAL `, `CREDIT`, `DEBIT `, and data-layer `READ`/`WRITE`).

## Notes and Limitations
- Storage is in working memory, so balance persistence is only for the current runtime session.
- There is no student identifier; the system currently models one shared account balance.
- Input validation for non-numeric or negative transaction amounts is not implemented.
- No audit log or transaction history is captured.

## Sequence Diagram (Data Flow)

```mermaid
sequenceDiagram
  autonumber
  actor U as User
  participant M as MainProgram (main.cob)
  participant O as Operations (operations.cob)
  participant D as DataProgram (data.cob)
  participant S as STORAGE-BALANCE

  loop Until user selects Exit
    U->>M: Select menu option (1-4)
    M->>M: Map choice to operation code

    alt Choice = 1 (View Balance)
      M->>O: CALL Operations('TOTAL ')
      O->>D: CALL DataProgram('READ', FINAL-BALANCE)
      D->>S: Read current balance
      S-->>D: STORAGE-BALANCE value
      D-->>O: Return FINAL-BALANCE
      O-->>M: Display current balance
      M-->>U: Current balance output

    else Choice = 2 (Credit Account)
      M->>O: CALL Operations('CREDIT')
      O-->>U: Prompt for credit amount
      U-->>O: Enter AMOUNT
      O->>D: CALL DataProgram('READ', FINAL-BALANCE)
      D->>S: Read current balance
      S-->>D: STORAGE-BALANCE value
      D-->>O: Return FINAL-BALANCE
      O->>O: FINAL-BALANCE = FINAL-BALANCE + AMOUNT
      O->>D: CALL DataProgram('WRITE', FINAL-BALANCE)
      D->>S: Update STORAGE-BALANCE
      S-->>D: Persisted in memory
      D-->>O: Write complete
      O-->>M: Display new balance
      M-->>U: Credit success output

    else Choice = 3 (Debit Account)
      M->>O: CALL Operations('DEBIT ')
      O-->>U: Prompt for debit amount
      U-->>O: Enter AMOUNT
      O->>D: CALL DataProgram('READ', FINAL-BALANCE)
      D->>S: Read current balance
      S-->>D: STORAGE-BALANCE value
      D-->>O: Return FINAL-BALANCE

      alt FINAL-BALANCE >= AMOUNT
        O->>O: FINAL-BALANCE = FINAL-BALANCE - AMOUNT
        O->>D: CALL DataProgram('WRITE', FINAL-BALANCE)
        D->>S: Update STORAGE-BALANCE
        S-->>D: Persisted in memory
        D-->>O: Write complete
        O-->>M: Display new balance
        M-->>U: Debit success output
      else Insufficient funds
        O-->>M: Display insufficient funds
        M-->>U: Debit rejected output
      end

    else Choice = 4 (Exit)
      M->>M: CONTINUE-FLAG = 'NO'
      M-->>U: Exit message

    else Invalid choice
      M-->>U: Invalid choice message
    end
  end
```
