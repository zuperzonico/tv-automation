const BasePage = require('./BasePage');
const RemoteControlHelper = require('../utils/remoteControl');

class AppsPage extends BasePage {
  
  constructor(page) {
    super(page);
    this.remote = new RemoteControlHelper(page);
    
    this.selectors = {
      appsContainer: '.apps-container, [role="list"]', 
      appItem: '[role="listitem"], .app-item',
      focusedApp: '[data-focused="focused"]',
      pageTitle: '[aria-label*="Apps"], .page-title'
    };
  }

  async waitForPageLoad() {
    try {
      await this.page.waitForTimeout(3000);
      console.log('✅ Apps page loaded');
      return true;
    } catch (error) {
      console.error('Error waiting for Apps page:', error);
      return false;
    }
  }

  async navigateToAppsFromHome() {
    try {
      console.log('📱 Navigating to Apps from Home...');
      
      await this.remote.moveUp(2);
      await this.remote.delay(1000);
      
      await this.remote.moveRight(5);
      await this.remote.delay(1000);
      
      // Press Enter to open Apps
      await this.remote.confirm();
      await this.remote.delay(3000);
      
      console.log('Successfully navigated to Apps');
      return true;
      
    } catch (error) {
      console.error('Error navigating to Apps:', error);
      return false;
    }
  }

  async getAllApps() {
    try {
      const apps = [];
      const appElements = this.page.locator(this.selectors.appItem);
      const count = await appElements.count();
      
      for (let i = 0; i < count; i++) {
        const testid = await appElements.nth(i).getAttribute('data-testid');
        const ariaLabel = await appElements.nth(i).getAttribute('aria-label');
        const isFocused = await appElements.nth(i).getAttribute('data-focused') === 'focused';
        
        apps.push({ 
          testId: testid, 
          ariaLabel: ariaLabel, 
          isFocused: isFocused,
          index: i
        });
      }
      
      console.log(`📱 Available apps: ${apps.length}`);
      return apps;
      
    } catch (error) {
      console.error('Error getting apps list:', error);
      return [];
    }
  }

  async focusOnApp(appName, maxAttempts = 15) {
    try {
      console.log(`Focusing on app: ${appName}`);
      
      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        const apps = await this.getAllApps();
        const focusedApp = apps.find(app => app.isFocused);
        const targetApp = apps.find(app => 
          app.ariaLabel?.toLowerCase().includes(appName.toLowerCase()) ||
          app.testId?.toLowerCase().includes(appName.toLowerCase())
        );
        
        if (focusedApp && targetApp && focusedApp.index === targetApp.index) {
          console.log(`✅ ${appName} is focused`);
          return true;
        }
        
        await this.remote.moveRight();
        await this.remote.delay(500);
      }
      
      console.log(`Could not focus on ${appName}`);
      return false;
      
    } catch (error) {
      console.error('Error focusing on app:', error);
      return false;
    }
  }

  async openApp(appName) {
    try {
      const focused = await this.focusOnApp(appName);
      if (!focused) {
        return { success: false, error: `Could not focus on ${appName}` };
      }
      
      await this.remote.delay(1000);
      await this.remote.confirm();
      await this.remote.delay(3000);
      
      console.log(`${appName} app opened`);
      return { success: true, appName: appName };
      
    } catch (error) {
      console.error(`Error opening ${appName}:`, error);
      return { success: false, error: error.message };
    }
  }

  async goBackToHome() {
    try {
      await this.remote.goBack();
      await this.page.waitForTimeout(2000);
      console.log('Returned to home');
      return true;
    } catch (error) {
      console.error('Error going back to home:', error);
      return false;
    }
  }

  async isOnAppsPage() {
    try {
      // Verify we're on Apps page by checking if we have app items
      const appCount = await this.page.locator(this.selectors.appItem).count();
      return appCount > 0;
    } catch (error) {
      return false;
    }
  }

  // Método principal para agregar app a favoritos
  async addAppToFavorites() {
    try {
      console.log('📱 Navigating to Apps from Home...');
      
      // From favorites (bottom) move 2 up to reach menu
      await this.remote.moveDown(3);
      await this.remote.delay(1000);

      // Press Enter to open Apps
      await this.remote.confirm();
      await this.remote.delay(3000);
      await this.remote.confirm();
      await this.remote.delay(3000);

      
      console.log('Successfully navigated to Apps');
      return true;
      
    } catch (error) {
      console.error('Error navigating to Apps:', error);
      return false;
    }
  }
}

module.exports = AppsPage;