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
    
    console.log('\n=== 🧪 Starting App Removal Test ===');
    
    // Get initial count
    const initialCount = await homePage.getFavoriteAppsCount();
    console.log(`📊 Initial apps: ${initialCount}`);
    
    // Remove first removable app
    const result = await homePage.removeFirstAppFromFavorites();
    
    // Verify result
    if (result.success) {
      console.log(`✅ TEST PASSED: ${result.removedApp} was removed`);
      
      // Verify final count
      const finalCount = await homePage.getFavoriteAppsCount();
      console.log(`📊 Final apps: ${finalCount}`);
      
      expect(finalCount).toBe(initialCount - 1);
    } else {
      console.log(`❌ TEST FAILED: ${result.error}`);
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
    
    console.log('\n=== 🧪 Starting Apps Navigation Test ===');
    
    // Navigate to Apps using the simple method
    const navigated = await appsPage.navigateToAppsFromHome();
    expect(navigated).toBe(true);
    
    // Verify we're on Apps page
    const isOnAppsPage = await appsPage.isOnAppsPage();
    expect(isOnAppsPage).toBe(true);
    
    // Get available apps
    const availableApps = await appsPage.getAllApps();
    expect(availableApps.length).toBeGreaterThan(0);
    
    console.log(`📱 Found ${availableApps.length} apps`);
    
    // Try to focus on Netflix
    const netflixFocused = await appsPage.focusOnApp('Netflix');
    
    // Go back home
    await appsPage.goBackToHome();
    
    console.log('✅ Apps navigation test completed');
  });
});