import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';

const PASSWORD = 'secret_sauce';

test.describe('Authentication & Cart Module', () => {
  test('TC-01: Valid user can log in and add a product to the cart', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventory = new InventoryPage(page);

    await loginPage.goto();
    await loginPage.login('standard_user', PASSWORD);
    await expect(page).toHaveURL('https://www.saucedemo.com/inventory.html');

    await inventory.addToCart('sauce-labs-backpack');
    await expect(inventory.cartBadge).toHaveText('1');
  });

  test('TC-02: Locked-out user sees an error message', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login('locked_out_user', PASSWORD);

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText('Sorry, this user has been locked out.');
  });
});

test.describe('Checkout & UI Integrity Module', () => {
  test('TC-03: Checkout form keeps the first and last name the user types', async ({ page }) => {
    // Known bug: for problem_user, typing in Last Name overwrites First Name.
    // The test asserts the correct behaviour, so it is expected to fail until the bug is fixed.
    test.fail(true, 'Known bug: Last Name input overwrites First Name for problem_user');

    const loginPage = new LoginPage(page);
    const inventory = new InventoryPage(page);
    const cart = new CartPage(page);
    const checkout = new CheckoutPage(page);

    await loginPage.goto();
    await loginPage.login('problem_user', PASSWORD);
    await inventory.addToCart('sauce-labs-backpack');
    await inventory.openCart();
    await cart.checkout();

    await checkout.fillName('Prapathomsit', 'Attapakkanon');

    await expect(checkout.firstNameInput).toHaveValue('Prapathomsit');
    await expect(checkout.lastNameInput).toHaveValue('Attapakkanon');
  });
});

test.describe('Performance Module', () => {
  test('TC-04: Product list loads within 10 seconds for a slow user', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventory = new InventoryPage(page);
    await loginPage.goto();

    const startTime = Date.now();
    await loginPage.login('performance_glitch_user', PASSWORD);
    await inventory.inventoryList.waitFor({ state: 'visible' });
    const duration = (Date.now() - startTime) / 1000;

    console.log(`performance_glitch_user: product list loaded in ${duration} s`);
    expect(duration).toBeLessThan(10);
  });
});
