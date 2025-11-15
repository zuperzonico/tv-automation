class RemoteControlHelper {
  
  constructor(page) {
    this.page = page;
    this.keyDelay = 300;
  }

  async pressKey(key, count = 1) {
    for (let i = 0; i < count; i++) {
      await this.page.keyboard.press(key);
      await this.delay(this.keyDelay);
    }
  }

  async moveUp(steps = 1) {
    await this.pressKey('ArrowUp', steps);
  }

  async moveDown(steps = 1) {
    await this.pressKey('ArrowDown', steps);
  }

  async moveLeft(steps = 1) {
    await this.pressKey('ArrowLeft', steps);
  }

  async moveRight(steps = 1) {
    await this.pressKey('ArrowRight', steps);
  }

  async confirm() {
    await this.pressKey('Enter');
  }

  async goBack() {
    await this.pressKey('Escape');
  }

  async longPressOnFocusedElement(duration = 4000) {
    await this.page.keyboard.down('Enter');
    await this.delay(duration);
    await this.page.keyboard.up('Enter');
    await this.delay(1000);
  }

  async focusElement(selector, maxMoves = 15) {
    for (let move = 0; move < maxMoves; move++) {
      const isFocused = await this.page.evaluate((sel) => {
        const el = document.querySelector(sel);
        return el && document.activeElement === el;
      }, selector);

      if (isFocused) {
        return true;
      }

      await this.moveRight();
      await this.delay(200);
    }
    return false;
  }

  async navigateToMenuItem(menuIndex, startFromLeft = true) {
    if (startFromLeft) {
      // Move to the first menu item (Home)
      await this.moveLeft(10); // Ensure we're at the start
      await this.delay(500);
    }
    
    // Navigate to the desired menu item
    await this.moveRight(menuIndex);
    await this.delay(1000);
    
    // Confirm selection
    await this.confirm();
    await this.delay(2000);
  }

  async delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = RemoteControlHelper;