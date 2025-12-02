class PasswordGenerator {
  constructor() {
    this.initializeElements();
    this.bindEvents();
    this.passwordHistory = [];
    this.generatePassword();
  }

  initializeElements() {
    this.passwordOutput = document.getElementById('passwordOutput');
    this.copyBtn = document.getElementById('copyBtn');
    this.lengthSlider = document.getElementById('lengthSlider');
    this.lengthValue = document.getElementById('lengthValue');
    this.generateBtn = document.getElementById('generateBtn');
    this.strengthFill = document.getElementById('strengthFill');
    this.strengthText = document.getElementById('strengthText');
    this.notification = document.getElementById('notification');
    this.passwordHistoryEl = document.getElementById('passwordHistory');

    // Checkboxes
    this.uppercaseCheck = document.getElementById('uppercase');
    this.lowercaseCheck = document.getElementById('lowercase');
    this.numbersCheck = document.getElementById('numbers');
    this.symbolsCheck = document.getElementById('symbols');
    this.excludeSimilarCheck = document.getElementById('excludeSimilar');
    this.excludeAmbiguousCheck = document.getElementById('excludeAmbiguous');
  }

  bindEvents() {
    this.lengthSlider.addEventListener('input', () => {
      this.lengthValue.textContent = this.lengthSlider.value;
      this.generatePassword();
    });

    this.generateBtn.addEventListener('click', () => {
      this.generatePassword();
    });

    this.copyBtn.addEventListener('click', () => {
      this.copyToClipboard();
    });

    // Auto-generate when options change
    [this.uppercaseCheck, this.lowercaseCheck, this.numbersCheck, 
     this.symbolsCheck, this.excludeSimilarCheck, this.excludeAmbiguousCheck].forEach(checkbox => {
      checkbox.addEventListener('change', () => {
        this.generatePassword();
      });
    });

    // Generate on Enter key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        this.generatePassword();
      }
    });
  }

  getCharacterSets() {
    const sets = {
      uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
      lowercase: 'abcdefghijklmnopqrstuvwxyz',
      numbers: '0123456789',
      symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
    };

    const similar = '0O1lI';
    const ambiguous = '{}[]()/\\\'\"~,;.<>';

    let charset = '';
    let requiredChars = [];

    if (this.uppercaseCheck.checked) {
      let upperSet = sets.uppercase;
      if (this.excludeSimilarCheck.checked) {
        upperSet = upperSet.replace(/[OI]/g, '');
      }
      charset += upperSet;
      requiredChars.push(this.getRandomChar(upperSet));
    }

    if (this.lowercaseCheck.checked) {
      let lowerSet = sets.lowercase;
      if (this.excludeSimilarCheck.checked) {
        lowerSet = lowerSet.replace(/[l]/g, '');
      }
      charset += lowerSet;
      requiredChars.push(this.getRandomChar(lowerSet));
    }

    if (this.numbersCheck.checked) {
      let numberSet = sets.numbers;
      if (this.excludeSimilarCheck.checked) {
        numberSet = numberSet.replace(/[01]/g, '');
      }
      charset += numberSet;
      requiredChars.push(this.getRandomChar(numberSet));
    }

    if (this.symbolsCheck.checked) {
      let symbolSet = sets.symbols;
      if (this.excludeAmbiguousCheck.checked) {
        symbolSet = symbolSet.replace(/[{}[\]()/\\'"~,;.<>]/g, '');
      }
      charset += symbolSet;
      requiredChars.push(this.getRandomChar(symbolSet));
    }

    return { charset, requiredChars };
  }

  getRandomChar(str) {
    return str.charAt(Math.floor(Math.random() * str.length));
  }

  generatePassword() {
    const length = parseInt(this.lengthSlider.value);
    const { charset, requiredChars } = this.getCharacterSets();

    if (!charset) {
      this.passwordOutput.value = '';
      this.updateStrengthMeter(0);
      return;
    }

    let password = '';
    
    // Add required characters first
    requiredChars.forEach(char => {
      password += char;
    });

    // Fill the rest randomly
    for (let i = password.length; i < length; i++) {
      password += this.getRandomChar(charset);
    }

    // Shuffle the password
    password = this.shuffleString(password);

    this.passwordOutput.value = password;
    this.updateStrengthMeter(this.calculateStrength(password));
    this.addToHistory(password);
  }

  shuffleString(str) {
    return str.split('').sort(() => Math.random() - 0.5).join('');
  }

  calculateStrength(password) {
    let score = 0;
    
    // Length bonus
    if (password.length >= 8) score += 25;
    if (password.length >= 12) score += 25;
    if (password.length >= 16) score += 25;
    
    // Character variety bonus
    if (/[a-z]/.test(password)) score += 5;
    if (/[A-Z]/.test(password)) score += 5;
    if (/[0-9]/.test(password)) score += 5;
    if (/[^A-Za-z0-9]/.test(password)) score += 10;
    
    // Penalty for common patterns
    if (/(.)\1{2,}/.test(password)) score -= 10;
    if (/123|abc|qwe/i.test(password)) score -= 15;
    
    return Math.min(100, Math.max(0, score));
  }

  updateStrengthMeter(strength) {
    this.strengthFill.style.width = strength + '%';
    
    let strengthClass = '';
    let strengthLabel = '';
    
    if (strength < 20) {
      strengthClass = 'strength-very-weak';
      strengthLabel = 'Très faible';
    } else if (strength < 40) {
      strengthClass = 'strength-weak';
      strengthLabel = 'Faible';
    } else if (strength < 60) {
      strengthClass = 'strength-fair';
      strengthLabel = 'Correct';
    } else if (strength < 80) {
      strengthClass = 'strength-good';
      strengthLabel = 'Bon';
    } else {
      strengthClass = 'strength-strong';
      strengthLabel = 'Très fort';
    }
    
    this.strengthFill.className = 'strength-fill ' + strengthClass;
    this.strengthText.textContent = strengthLabel;
    this.strengthText.className = 'strength-text ' + strengthClass + '-text';
  }

  async copyToClipboard() {
    try {
      await navigator.clipboard.writeText(this.passwordOutput.value);
      this.showNotification('Mot de passe copié dans le presse-papiers!');
    } catch (err) {
      // Fallback for older browsers
      this.passwordOutput.select();
      document.execCommand('copy');
      this.showNotification('Mot de passe copié dans le presse-papiers!');
    }
  }

  showNotification(message) {
    this.notification.querySelector('span').textContent = message;
    this.notification.classList.add('show');
    
    setTimeout(() => {
      this.notification.classList.remove('show');
    }, 3000);
  }

  addToHistory(password) {
    if (password && !this.passwordHistory.includes(password)) {
      this.passwordHistory.unshift(password);
      
      // Keep only last 5 passwords
      if (this.passwordHistory.length > 5) {
        this.passwordHistory.pop();
      }
      
      this.updateHistoryDisplay();
    }
  }

  updateHistoryDisplay() {
    if (this.passwordHistory.length === 0) {
      this.passwordHistoryEl.innerHTML = '<p class="no-history">Aucun mot de passe généré récemment</p>';
      return;
    }

    this.passwordHistoryEl.innerHTML = this.passwordHistory
      .map(password => `
        <div class="history-item" onclick="passwordGen.copyHistoryPassword('${password}')">
          ${password}
        </div>
      `).join('');
  }

  async copyHistoryPassword(password) {
    try {
      await navigator.clipboard.writeText(password);
      this.showNotification('Mot de passe de l\'historique copié!');
    } catch (err) {
      console.error('Erreur lors de la copie:', err);
    }
  }
}

// Initialize the password generator when the page loads
let passwordGen;
document.addEventListener('DOMContentLoaded', () => {
  passwordGen = new PasswordGenerator();
});

// Add some keyboard shortcuts
document.addEventListener('keydown', (e) => {
  // Ctrl/Cmd + G to generate new password
  if ((e.ctrlKey || e.metaKey) && e.key === 'g') {
    e.preventDefault();
    passwordGen.generatePassword();
  }
  
  // Ctrl/Cmd + C to copy password (when focused on password field)
  if ((e.ctrlKey || e.metaKey) && e.key === 'c' && document.activeElement === passwordGen.passwordOutput) {
    passwordGen.copyToClipboard();
  }
});
