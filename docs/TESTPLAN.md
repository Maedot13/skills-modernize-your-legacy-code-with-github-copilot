# COBOL Accounting System Test Plan

This test plan documents the current business behavior of the legacy COBOL accounting application so it can be reviewed and validated with business stakeholders before the code is translated into a Node.js application.

## Business Scope

The current application supports:

- Viewing the current account balance
- Crediting funds to the account
- Debiting funds from the account
- Rejecting invalid menu selections
- Exiting the application
- Preserving the current balance in program storage between operations

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status (Pass/Fail) | Comments |
| --- | --- | --- | --- | --- | --- | --- | --- |
| TC-01 | Application launches and displays the main menu | COBOL application has been compiled successfully and the executable is available | 1. Run `./accountsystem` 2. Observe the initial screen | The application displays the account menu with options 1-4 and prompts the user to choose an action |  | TBD | Confirms the user can access the system entry point |
| TC-02 | View balance returns the current account balance | Application is running and the account has not been modified since startup | 1. Select option `1` from the menu | The system displays `Current balance: 1000.00` |  | TBD | Validates the default starting balance defined in the COBOL logic |
| TC-03 | Credit operation increases the balance by the entered amount | Application is running and the current balance is `1000.00` | 1. Select option `2` 2. Enter `250.50` | The app displays `Amount credited. New balance: 1250.50` and the new balance is stored |  | TBD | Verifies the `ADD` operation and the value written back to storage |
| TC-04 | Credit operation persists for later balance checks | Application is running after a successful credit transaction | 1. Select option `2` 2. Enter `350.25` 3. Select option `1` | The balance shown after the second read is `1350.25` |  | TBD | Validates write/read state persistence within the application |
| TC-05 | Debit operation reduces the balance when funds are available | Application is running and the current balance exceeds the requested debit amount | 1. Select option `3` 2. Enter `200.00` | The app displays `Amount debited. New balance: <updated-balance>` and reduces the stored balance |  | TBD | Confirms the `SUBTRACT` transaction logic |
| TC-06 | Debit operation is rejected when the amount exceeds the available balance | Application is running with a current balance lower than the debit request | 1. Select option `3` 2. Enter an amount greater than the current balance, for example `1500.00` | The system displays `Insufficient funds for this debit.` and the balance remains unchanged |  | TBD | Verifies the business rule preventing overdrafts |
| TC-07 | Invalid choice is rejected and the menu is shown again | Application is running | 1. Select option `9` or any value outside `1-4` | The application displays `Invalid choice, please select 1-4.` and returns to the menu prompt |  | TBD | Validates the `WHEN OTHER` branch in the menu evaluation |
| TC-08 | Exit option closes the application cleanly | Application is running | 1. Select option `4` | The system displays `Exiting the program. Goodbye!` and terminates |  | TBD | Confirms the user can exit the program intentionally |
| TC-09 | Menu loop continues until the user exits | Application is running | 1. Select option `2` 2. Enter a valid amount 3. Select option `1` 4. Select option `3` 5. Enter a valid amount 6. Select option `4` | The application continues to process each selected action in sequence and ends only after the exit option is chosen |  | TBD | Validates the looped user workflow and in-memory state across multiple operations |
| TC-10 | Currency values preserve cents correctly | Application is running and the account balance is known | 1. Select option `2` 2. Enter `12.34` 3. Select option `1` | The displayed balance reflects exact cents and preserves decimal precision |  | TBD | Confirms the `PIC 9(6)V99` balance format is handling monetary values correctly |
| TC-11 | Starting balance is initialized to a known value for new sessions | The app has not been run yet or a fresh compiled executable is used | 1. Start the application 2. Choose option `1` | The initial balance starts at `1000.00` and is not empty or negative |  | TBD | Confirms the default business rule for account opening value |
| TC-12 | Multiple valid transactions maintain the expected running balance | Application is running with a known starting balance | 1. Select option `2` and credit `100.00` 2. Select option `3` and debit `50.00` 3. Select option `1` | The final displayed balance equals `1050.00` |  | TBD | Validates cumulative business logic across several transactions |

## Notes for Stakeholder Validation

- The current application is a simple account management system with a single static balance value stored in memory.
- The expected business rule is: starting balance is `1000.00`, credits increase balance, debits decrease balance only when sufficient funds exist, and invalid menu choices are rejected.
- Once this test plan is approved by stakeholders, the same scenarios can be converted into automated unit and integration tests for a Node.js implementation.
