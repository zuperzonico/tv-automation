const RemoteControlHelper = require('../utils/remoteControl');

class BasePage {
  
  constructor(page) {
    this.page = page;
    this.remote = new RemoteControlHelper(page);
  }

  async goTo(url) {
    try {
      await this.page.goto(url, { waitUntil: 'networkidle' });
      await this.page.waitForLoadState('domcontentloaded');
    } catch (error) {
      console.log('Navigation error:', error.message);
      throw error;
    }
  }

  async waitForElement(selector, timeout = 10000) {
    await this.page.waitForSelector(selector, { timeout });
  }

  async takeScreenshot(testName) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const screenshotPath = `test-results/screenshots/${testName}-${timestamp}.png`;
    await this.page.screenshot({ path: screenshotPath, fullPage: true });
    return screenshotPath;
  }

  async getElementCount(selector) {
    return await this.page.$$eval(selector, elements => elements.length);
  }

  async waitForTimeout(ms) {
    await this.page.waitForTimeout(ms);
  }
}

module.exports = BasePage;