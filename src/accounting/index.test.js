import { describe, it, expect, vi } from 'vitest';

import { AccountApp, AccountOperations, AccountStorage } from './index.js';

describe('AccountStorage', () => {
  it('initializes with the legacy default balance of 1000.00', () => {
    const storage = new AccountStorage();

    expect(storage.read()).toBe(1000);
  });

  it('reads and writes the stored account balance', () => {
    const storage = new AccountStorage();

    storage.write(1350.25);

    expect(storage.read()).toBe(1350.25);
  });
});

describe('AccountOperations', () => {
  it('returns the current balance without changing it', () => {
    const storage = new AccountStorage();
    const operations = new AccountOperations(storage);

    expect(operations.viewBalance()).toBe(1000);
    expect(storage.read()).toBe(1000);
  });

  it('credits the balance and persists the updated total', () => {
    const storage = new AccountStorage();
    const operations = new AccountOperations(storage);

    const updatedBalance = operations.credit(250.5);

    expect(updatedBalance).toBe(1250.5);
    expect(storage.read()).toBe(1250.5);
  });

  it('debits the balance when funds are available', () => {
    const storage = new AccountStorage();
    const operations = new AccountOperations(storage);

    const remainingBalance = operations.debit(200);

    expect(remainingBalance).toBe(800);
    expect(storage.read()).toBe(800);
  });

  it('rejects a debit when the amount exceeds the current balance', () => {
    const storage = new AccountStorage();
    const operations = new AccountOperations(storage);

    const remainingBalance = operations.debit(1500);

    expect(remainingBalance).toBeNull();
    expect(storage.read()).toBe(1000);
  });
});

describe('AccountApp', () => {
  it('displays the current balance and exits when the user chooses option 1 then option 4', async () => {
    const app = new AccountApp();
    const responses = ['1', '4'];
    app.askQuestion = async () => responses.shift();
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    await app.run();

    expect(logSpy).toHaveBeenCalledWith('Current balance: 1000.00');
    expect(logSpy).toHaveBeenCalledWith('Exiting the program. Goodbye!');

    logSpy.mockRestore();
  });

  it('rejects invalid menu selections and returns to the menu until exit is chosen', async () => {
    const app = new AccountApp();
    const responses = ['9', '4'];
    app.askQuestion = async () => responses.shift();
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    await app.run();

    expect(logSpy).toHaveBeenCalledWith('Invalid choice, please select 1-4.');
    expect(logSpy).toHaveBeenCalledWith('Exiting the program. Goodbye!');

    logSpy.mockRestore();
  });

  it('credits funds and then shows the updated amount before exiting', async () => {
    const app = new AccountApp();
    const responses = ['2', '250.50', '4'];
    app.askQuestion = async () => responses.shift();
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    await app.run();

    expect(logSpy).toHaveBeenCalledWith('Amount credited. New balance: 1250.50');
    expect(logSpy).toHaveBeenCalledWith('Exiting the program. Goodbye!');

    logSpy.mockRestore();
  });

  it('prevents debits that exceed the available balance', async () => {
    const app = new AccountApp();
    const responses = ['3', '1500.00', '4'];
    app.askQuestion = async () => responses.shift();
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    await app.run();

    expect(logSpy).toHaveBeenCalledWith('Insufficient funds for this debit.');
    expect(logSpy).toHaveBeenCalledWith('Exiting the program. Goodbye!');

    logSpy.mockRestore();
  });
});
