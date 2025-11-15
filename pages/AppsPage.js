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
      return true;
    } catch (error) {
      return false;
    }
  }

  async navigateToAppsFromHome() {
    try {
      await this.remote.moveUp(2);
      await this.remote.delay(1000);
      
      await this.remote.moveRight(5);
      await this.remote.delay(1000);
      
      await this.remote.confirm();
      await this.remote.delay(3000);
      
      return true;
      
    } catch (error) {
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
      
      return apps;
      
    } catch (error) {
      return [];
    }
  }

  async focusOnApp(appName, maxAttempts = 15) {
    try {
      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        const apps = await this.getAllApps();
        const focusedApp = apps.find(app => app.isFocused);
        const targetApp = apps.find(app => 
          app.ariaLabel?.toLowerCase().includes(appName.toLowerCase()) ||
          app.testId?.toLowerCase().includes(appName.toLowerCase())
        );
        
        if (focusedApp && targetApp && focusedApp.index === targetApp.index) {
          return true;
        }
        
        await this.remote.moveRight();
        await this.remote.delay(500);
      }
      
      return false;
      
    } catch (error) {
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
      
      return { success: true, appName: appName };
      
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async goBackToHome() {
    try {
      await this.remote.goBack();
      await this.page.waitForTimeout(2000);
      return true;
    } catch (error) {
      return false;
    }
  }

  async isOnAppsPage() {
    try {
      const appCount = await this.page.locator(this.selectors.appItem).count();
      return appCount > 0;
    } catch (error) {
      return false;
    }
  }

  async addAppToFavorites() {
    try {
      await this.remote.moveDown(3);
      await this.remote.delay(1000);

      await this.remote.confirm();
      await this.remote.delay(3000);
      await this.remote.confirm();
      await this.remote.delay(3000);

      return { success: true };
      
    } catch (error) {
      return { success: false, error: error.message };     }
  }
}

module.exports = AppsPage;