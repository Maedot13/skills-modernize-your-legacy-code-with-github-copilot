#!/usr/bin/env node

const readline = require('readline');

class AccountStorage {
  constructor() {
    this.balance = 1000.0;
  }

  read() {
    return this.balance;
  }

  write(balance) {
    this.balance = Number(balance);
    return this.balance;
  }
}

class AccountOperations {
  constructor(storage) {
    this.storage = storage;
  }

  viewBalance() {
    return this.storage.read();
  }

  credit(amount) {
    const currentBalance = this.storage.read();
    const updatedBalance = currentBalance + amount;
    this.storage.write(updatedBalance);
    return updatedBalance;
  }

  debit(amount) {
    const currentBalance = this.storage.read();

    if (currentBalance >= amount) {
      const updatedBalance = currentBalance - amount;
      this.storage.write(updatedBalance);
      return updatedBalance;
    }

    return null;
  }
}

class AccountApp {
  constructor() {
    this.storage = new AccountStorage();
    this.operations = new AccountOperations(this.storage);
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
  }

  formatCurrency(value) {
    return Number(value).toFixed(2);
  }

  showMenu() {
    console.log('--------------------------------');
    console.log('Account Management System');
    console.log('1. View Balance');
    console.log('2. Credit Account');
    console.log('3. Debit Account');
    console.log('4. Exit');
    console.log('--------------------------------');
  }

  askQuestion(promptText) {
    return new Promise((resolve) => {
      this.rl.question(promptText, (answer) => resolve(answer));
    });
  }

  async run() {
    let continueFlag = true;

    while (continueFlag) {
      this.showMenu();
      const userChoice = Number(await this.askQuestion('Enter your choice (1-4): '));

      switch (userChoice) {
        case 1: {
          const balance = this.operations.viewBalance();
          console.log(`Current balance: ${this.formatCurrency(balance)}`);
          break;
        }
        case 2: {
          const amount = Number(await this.askQuestion('Enter credit amount: '));
          const newBalance = this.operations.credit(amount);
          console.log(`Amount credited. New balance: ${this.formatCurrency(newBalance)}`);
          break;
        }
        case 3: {
          const amount = Number(await this.askQuestion('Enter debit amount: '));
          const remainingBalance = this.operations.debit(amount);

          if (remainingBalance !== null) {
            console.log(`Amount debited. New balance: ${this.formatCurrency(remainingBalance)}`);
          } else {
            console.log('Insufficient funds for this debit.');
          }
          break;
        }
        case 4:
          continueFlag = false;
          break;
        default:
          console.log('Invalid choice, please select 1-4.');
          break;
      }
    }

    console.log('Exiting the program. Goodbye!');
    this.rl.close();
  }
}

if (require.main === module) {
  const app = new AccountApp();
  app.run().catch((error) => {
    console.error('Account app error:', error);
    process.exit(1);
  });
}

module.exports = { AccountStorage, AccountOperations, AccountApp };
