const BasePage = require('./BasePage');

class ChannelsPage extends BasePage {
  
  constructor(page) {
    super(page);
    
    this.selectors = {
      channelsTab: '[href*="channels"], [data-testid*="channels"]',
      channelGrid: '.channel-grid, [data-testid*="channel-list"]',
      channelCard: '.channel-card, [data-testid*="channel-item"]',
      channelPlayer: '.channel-player, [data-testid*="player"]'
    };
  }

  async goToChannels() {
    await this.remote.focusElement(this.selectors.channelsTab);
    await this.remote.confirm();
    await this.waitForTimeout(2000);
  }

  async isChannelsPageLoaded() {
    const channelList = await this.page.$(this.selectors.channelGrid);
    return channelList !== null;
  }

  async getTotalChannels() {
    return await this.getElementCount(this.selectors.channelCard);
  }

  async selectChannel(channelIndex = 0) {
    const channels = await this.page.$$(this.selectors.channelCard);
    if (channels.length > channelIndex) {
      await this.remote.moveRight(channelIndex);
      await this.waitForTimeout(800);
      await this.remote.confirm();
      await this.waitForTimeout(1500);
      return true;
    }
    return false;
  }

  async isChannelPlaying() {
    const player = await this.page.$(this.selectors.channelPlayer);
    return player !== null;
  }
}

module.exports = ChannelsPage;