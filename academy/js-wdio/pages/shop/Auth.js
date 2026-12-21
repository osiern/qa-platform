import { browser, $ } from '@wdio/globals';

export default function withAuth(Base) {
    return class Auth extends Base {
        expireSession() {
            return browser.execute(() => localStorage.setItem('qa-token', 'expired-practice'));
        }
        hasSession() {
            return browser.execute(() => localStorage.getItem('qa-token') !== null);
        }
        get profileSection() {
            return $('#profile');
        }
        async waitForLogin() {
            await browser.waitUntil(async () => (await this.message.getText()) === 'Вы вошли', {
                timeoutMsg: 'Не завершилась загрузка после входа',
            });
        }
        get authPanel() {
            return $('#auth');
        }
        get emailInput() {
            return $('[name="email"]');
        }
        get passwordInput() {
            return $('[name="password"]');
        }
        get showPasswordCheckbox() {
            return $('#show-password');
        }
        get loginButton() {
            return $('#auth-form button[type="submit"]');
        }
        get registerButton() {
            return $('#register');
        }
        get logoutButton() {
            return $('#identity button');
        }
        get identity() {
            return $('[data-testid="identity-email"]');
        }
        get profileButton() {
            return $('[data-view="profile"]');
        }
        get profileEmail() {
            return $('[data-testid="profile-email"]');
        }
        get profileNameInput() {
            return $('#profile-name');
        }
        get profileError() {
            return $('#profile-error');
        }
        get saveProfileButton() {
            return $('#save-profile');
        }
        async enterEmail(email) {
            await this.emailInput.setValue(email);
        }
        async enterPassword(password) {
            await this.passwordInput.setValue(password);
        }
        async enterProfileName(name) {
            await this.profileNameInput.setValue(name);
        }
        async submitLogin() {
            await this.loginButton.click();
        }
        async register() {
            await this.registerButton.click();
        }
        async openProfile() {
            await this.profileButton.click();
        }
        async saveProfile() {
            await this.saveProfileButton.click();
        }
        async setPasswordVisible(enabled) {
            if ((await this.showPasswordCheckbox.isSelected()) !== enabled)
                await this.showPasswordCheckbox.click();
        }
        async logout() {
            await this.logoutButton.click();
            await this.emailInput.waitForDisplayed();
        }
    };
}
