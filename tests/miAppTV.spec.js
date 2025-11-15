const { test, expect } = require('@playwright/test');
const HomePage = require('../pages/HomePage');
const AppsPage = require('../pages/AppsPage');

// Helper function for common setup
async function setupTest(page) {
  const homePage = new HomePage(page);
  await homePage.goTo('/');
  await homePage.waitForTimeout(5000);
  return homePage;
}

test.describe('TV App Removal Tests', () => {
  test('should remove first removable app from favorites', async ({ page }) => {
    const homePage = await setupTest(page);
    
    // Get initial count
    const initialCount = await homePage.getFavoriteAppsCount();
    
    // Remove first removable app
    const result = await homePage.removeFirstAppFromFavorites();
    
    // Verify result
    if (result.success) {
      // Verify final count
      const finalCount = await homePage.getFavoriteAppsCount();
      expect(finalCount).toBe(initialCount - 1);
    } else {
      if (!result.error.includes('No removable')) {
        throw new Error(result.error);
      }
    }
  });
});

test.describe('Apps Navigation Tests', () => {
  test('should navigate to Apps menu from home', async ({ page }) => {
    const appsPage = new AppsPage(page);
    
    // Go to home first
    await appsPage.goTo('/');
    await appsPage.waitForTimeout(5000);
    
    // Navigate to Apps
    const navigated = await appsPage.navigateToAppsFromHome();
    expect(navigated).toBe(true);
    
    // Verify we're on Apps page
    const isOnAppsPage = await appsPage.isOnAppsPage();
    expect(isOnAppsPage).toBe(true);
    
    // Add app to favorites
    const addAppToFavorites = await appsPage.addAppToFavorites();
    expect(addAppToFavorites.success).toBe(true);
    
    // Go back home
    await appsPage.goBackToHome();
  });
});