const BasePage = require('./BasePage');

class SearchPage extends BasePage {
  
  constructor(page) {
    super(page);
    
    this.selectors = {
      searchTab: '[href*="search"], [data-testid*="search"]',
      categoryItem: '.category-item, [data-testid*="category"]',
      categoryView: '.category-view, [data-testid*="category-content"]',
      searchInput: '.search-input, [data-testid*="search-input"]'
    };
  }

  async openSearchSection() {
    await this.remote.focusElement(this.selectors.searchTab);
    await this.remote.confirm();
    await this.waitForTimeout(2000);
  }

  async pickCategory(categoryIndex = 0) {
    const categories = await this.page.$$(this.selectors.categoryItem);
    if (categories.length > categoryIndex) {
      await this.remote.moveRight(categoryIndex);
      await this.waitForTimeout(700);
      await this.remote.confirm();
      await this.waitForTimeout(2000);
      return true;
    }
    return false;
  }

  async isCategoryDisplayed() {
    const categoryContent = await this.page.$(this.selectors.categoryView);
    return categoryContent !== null;
  }

  async searchForContent(query) {
    const searchInput = await this.page.$(this.selectors.searchInput);
    if (searchInput) {
      await this.remote.focusElement(this.selectors.searchInput);
      await this.page.fill(this.selectors.searchInput, query);
      await this.remote.confirm();
      await this.waitForTimeout(1500);
    }
  }
}

module.exports = SearchPage;