const BasePage = require('./BasePage');
const RemoteControlHelper = require('../utils/remoteControl');

class HomePage extends BasePage {
  
  constructor(page) {
    super(page);
    this.remote = new RemoteControlHelper(page);
    
    this.selectors = {
      favouritesContainer: '#favourite-apps',
      favouriteAppItem: '#favourite-apps ._favAppItem_1wbud_177',
      focusedApp: '[data-focused="focused"]',
      deleteButton: '[data-testid="editmode-remove-app"]',
            menuItem: '[role="menuitem"]',
      appsMenuItem: '#menu-item-6'

    };
    
    this.protectedApps = ['Watch TV', 'BBC Sounds', 'BBC iPlayer'];
  }

  async getFavoriteAppsList() {
    try {
      await this.page.waitForSelector(this.selectors.favouritesContainer, { timeout: 5000 });
      
      const apps = [];
      const appElements = this.page.locator(this.selectors.favouriteAppItem);
      const count = await appElements.count();
      
      for (let i = 0; i < count; i++) {
        const testid = await appElements.nth(i).getAttribute('data-testid');
        const ariaLabel = await appElements.nth(i).getAttribute('aria-label');
        const isFocused = await appElements.nth(i).getAttribute('data-focused') === 'focused';
        
        apps.push({ 
          testId: testid, 
          ariaLabel: ariaLabel, 
          isFocused: isFocused,
          index: i,
          isProtected: this.isProtectedApp(testid)
        });
      }
      
      console.log(`📱 Apps found: ${apps.length}`);
      return apps;
      
    } catch (error) {
      console.error('Error getting apps list:', error);
      return [];
    }
  }

  isProtectedApp(testId) {
    return this.protectedApps.some(protectedApp => testId === protectedApp);
  }

  async getFirstRemovableApp() {
    const apps = await this.getFavoriteAppsList();
    const removableApps = apps.filter(app => !app.isProtected);
    
    if (removableApps.length === 0) {
      console.log('❌ No removable apps found');
      return null;
    }
    
    const firstApp = removableApps[0];
    console.log(`🎯 First removable app: ${firstApp.testId}`);
    
    return firstApp;
  }

  async focusOnFirstRemovableApp(maxAttempts = 15) {
    const firstApp = await this.getFirstRemovableApp();
    if (!firstApp) return false;

    console.log(`🎯 Focusing on: ${firstApp.testId}`);
    
    if (firstApp.isFocused) {
      console.log(`✅ ${firstApp.testId} already focused`);
      return true;
    }

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const currentApps = await this.getFavoriteAppsList();
      const focusedApp = currentApps.find(app => app.isFocused);
      
      if (focusedApp && focusedApp.testId === firstApp.testId) {
        console.log(`✅ ${firstApp.testId} successfully focused`);
        return true;
      }

      await this.remote.moveRight();
      await this.remote.delay(800);
    }
    
    console.log(`❌ Could not focus on ${firstApp.testId}`);
    return false;
  }

  async removeFirstAppFromFavorites() {
    try {
      const targetApp = await this.getFirstRemovableApp();
      if (!targetApp) return { success: false, error: 'No removable apps' };

      console.log(`🎯 Removing: ${targetApp.testId}`);
      
      // Focus on the app using our helper
      await this.focusOnFirstRemovableApp();
      await this.remote.delay(2000);

      // Use the longPress method from RemoteControlHelper
      console.log('📱 Long press...');
      await this.remote.longPressOnFocusedElement();
      await this.remote.delay(1000);

      // Navigate to delete button using helper
      console.log('⬇️ Moving to delete button...');
      await this.remote.moveDown(1);
      await this.remote.delay(2000);

      // Confirm deletion using helper
      console.log('✅ Confirming deletion...');
      await this.remote.confirm();
      await this.remote.delay(3000);

      // Refresh to see changes
      console.log('🔄 Refreshing page...');
      await this.page.reload();
      await this.remote.delay(3000);

      // Verify deletion
      console.log('📊 Verifying deletion...');
      const finalApps = await this.getFavoriteAppsList();
      const targetAppStillExists = finalApps.some(app => app.testId === targetApp.testId);
      
      if (!targetAppStillExists) {
        console.log(`✅ SUCCESS: ${targetApp.testId} removed successfully`);
        return { success: true, removedApp: targetApp.testId };
      } else {
        console.log(`❌ FAILED: ${targetApp.testId} still exists`);
        return { success: false, error: 'App not removed' };
      }

    } catch (error) {
      console.error('💥 Error:', error.message);
      return { success: false, error: error.message };
    }
  }

  async getFavoriteAppsCount() {
    const appsList = await this.getFavoriteAppsList();
    return appsList.length;
  }

  async isAppInFavorites(testId) {
    const appsList = await this.getFavoriteAppsList();
    return appsList.some(app => app.testId === testId);
  }

  async getFocusedAppInfo() {
    const appsList = await this.getFavoriteAppsList();
    return appsList.find(app => app.isFocused) || null;
  }

  async navigateToAppsMenu() {
    try {
      console.log('📱 Navigating to Apps menu...');
      
      // First, ensure we're at the home screen and menu is accessible
      await this.page.waitForTimeout(2000);
      
      // Method 1: Direct navigation using menu index (Apps is item 6)
      await this.remote.navigateToMenuItem(5); // 0-based index (6th item = index 5)
      
      // Wait for Apps page to load
      await this.page.waitForTimeout(3000);
      
      // Return AppsPage instance
      return new AppsPage(this.page);
      
    } catch (error) {
      console.error('Error navigating to Apps menu:', error);
      throw error;
    }
  }

  async navigateToAppsMenuAlternative() {
    try {
      console.log('📱 Navigating to Apps menu (alternative method)...');
      
      // Method 2: Navigate step by step with verification
      await this.page.waitForTimeout(1000);
      
      // Start from left to ensure we're at the beginning
      await this.remote.moveLeft(10);
      await this.remote.delay(1000);
      
      // Navigate to Apps menu (6th item, so 5 moves right)
      for (let i = 0; i < 5; i++) {
        await this.remote.moveRight();
        await this.remote.delay(500);
        
        // Optional: Log current focused menu item
        const focusedItem = await this.page.evaluate(() => {
          const focused = document.querySelector('[role="menuitem"][data-focused="focused"]');
          return focused ? focused.getAttribute('aria-label') : 'Unknown';
        });
        console.log(`   → Focused on: ${focusedItem}`);
      }
      
      // Verify we're on Apps menu
      const isAppsFocused = await this.page.evaluate(() => {
        const appsItem = document.querySelector('#menu-item-6');
        return appsItem && appsItem.getAttribute('data-focused') === 'focused';
      });
      
      if (!isAppsFocused) {
        throw new Error('Not focused on Apps menu');
      }
      
      console.log('✅ Successfully focused on Apps menu');
      
      // Press Enter to open Apps
      await this.remote.confirm();
      await this.page.waitForTimeout(3000);
      
      return new AppsPage(this.page);
      
    } catch (error) {
      console.error('Error navigating to Apps menu:', error);
      throw error;
    }
  }

  async getCurrentFocusedMenuItem() {
    return await this.page.evaluate(() => {
      const focused = document.querySelector('[role="menuitem"][data-focused="focused"]');
      return focused ? {
        id: focused.id,
        ariaLabel: focused.getAttribute('aria-label'),
        text: focused.textContent
      } : null;
    });
  }
}

module.exports = HomePage;