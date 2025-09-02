class FeierabendCalculator {
    constructor() {
        try {
            console.log('FeierabendCalculator wird initialisiert...');
            this.isInitialized = false; // Flag für Initialisierung
            this.initializeStorage();
            this.initializeElements();
            this.loadSettings(); // Zuerst Einstellungen laden
            this.setDefaultValues(); // Dann Defaults nur für nicht gesetzte Werte
            this.calculate();
            this.setupInputValidation();
            this.initializeDarkMode();
            this.attachEventListeners(); // Event-Listener erst am Ende
            this.startLiveUpdate(); // Live-Update als Letztes
            this.isInitialized = true; // Initialisierung abgeschlossen
            console.log('FeierabendCalculator Initialisierung abgeschlossen');
        } catch (error) {
            console.error('Kritischer Fehler bei der Initialisierung:', error);
            this.showNotification('Fehler beim Laden der Anwendung. Bitte Seite neu laden.', 'error');
        }
    }

    initializeStorage() {
        // Prüfe localStorage-Verfügbarkeit
        this.storageAvailable = this.testLocalStorage();
        if (!this.storageAvailable) {
            console.warn('localStorage ist nicht verfügbar. Einstellungen werden nicht gespeichert.');
        }
    }

    testLocalStorage() {
        try {
            const test = 'test';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (e) {
            return false;
        }
    }

    getStorageItem(key, defaultValue = null) {
        if (!this.storageAvailable) return defaultValue;
        try {
            const item = localStorage.getItem(key);
            return item !== null ? item : defaultValue;
        } catch (e) {
            console.error('Fehler beim Laden von localStorage:', e);
            return defaultValue;
        }
    }

    setStorageItem(key, value) {
        if (!this.storageAvailable) return false;
        try {
            localStorage.setItem(key, value);
            return true;
        } catch (e) {
            console.error('Fehler beim Speichern in localStorage:', e);
            return false;
        }
    }

    removeStorageItem(key) {
        if (!this.storageAvailable) return false;
        try {
            localStorage.removeItem(key);
            return true;
        } catch (e) {
            console.error('Fehler beim Löschen aus localStorage:', e);
            return false;
        }
    }

    initializeDarkMode() {
        // Load theme setting
        const savedTheme = this.getStorageItem('theme', 'system');
        this.applyTheme(savedTheme);
        
        // Load color scheme setting
        const savedColorScheme = this.getStorageItem('colorScheme', 'default');
        this.applyColorScheme(savedColorScheme);
        
        // Set radio buttons (check if elements exist first)
        const themeRadio = document.querySelector(`input[name="theme"][value="${savedTheme}"]`);
        if (themeRadio) themeRadio.checked = true;
        
        const colorRadio = document.querySelector(`input[name="colorScheme"][value="${savedColorScheme}"]`);
        if (colorRadio) colorRadio.checked = true;
        
        console.log('Theme/Color initialized:', savedTheme, savedColorScheme);
    }

    openSettings() {
        this.settingsOverlay.classList.add('active');
        this.loadSettingsIntoPopup();
        this.loadWeeklySchedule(); // Lade Weekly Schedule Daten beim Öffnen
        document.body.style.overflow = 'hidden';
    }

    closeSettingsPopup() {
        this.settingsOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    loadSettingsIntoPopup() {
        console.log('=== LOAD SETTINGS INTO POPUP START ===');
        
        // Theme-Einstellungen laden
        const currentTheme = this.getStorageItem('theme', 'system');
        console.log('Loading theme into popup:', currentTheme);
        
        // Theme radio buttons setzen
        if (this.themeLight) this.themeLight.checked = (currentTheme === 'light');
        if (this.themeDark) this.themeDark.checked = (currentTheme === 'dark');  
        if (this.themeSystem) this.themeSystem.checked = (currentTheme === 'system');
        
        // Color scheme-Einstellungen laden
        const currentScheme = this.getStorageItem('colorScheme', 'default');
        console.log('Loading color scheme into popup:', currentScheme);
        
        // Color scheme radio buttons setzen
        if (this.colorDefault) this.colorDefault.checked = (currentScheme === 'default');
        if (this.colorOcean) this.colorOcean.checked = (currentScheme === 'ocean');
        if (this.colorSunset) this.colorSunset.checked = (currentScheme === 'sunset');
        if (this.colorForest) this.colorForest.checked = (currentScheme === 'forest');
        if (this.colorSpace) this.colorSpace.checked = (currentScheme === 'space');
        if (this.colorCherry) this.colorCherry.checked = (currentScheme === 'cherry');
        if (this.colorParty) this.colorParty.checked = (currentScheme === 'party');
        
        // Arbeitszeit-Einstellungen von den Hauptelementen laden
        this.popupWorkHours.value = this.workHoursSelect.value;
        this.popupBreakfastBreak.value = this.breakfastBreakInput.value;
        this.popupLunchBreak.value = this.lunchBreakInput.value;
        this.popupAutoCalculate.checked = this.autoCalculateEndCheckbox.checked;
        this.popupAutoPlusMinutes.value = this.autoPlusMinutesInput.value;
        
        // Load weekly schedule checkbox setting
        const savedSettings = this.getStorageItem('feierabendCalculatorSettings');
        if (savedSettings) {
            try {
                const settings = JSON.parse(savedSettings);
                this.popupUseWeeklySchedule.checked = settings.useWeeklySchedule || false;
                console.log('Popup-Einstellungen geladen:', settings);
            } catch (e) {
                console.error('Fehler beim Laden der Popup-Einstellungen:', e);
            }
        }
        
        // Update pause preset visual states
        this.updatePausePresetStates();
        
        console.log('=== LOAD SETTINGS INTO POPUP END ===');
    }

    applyBreakfastPreset(btn) {
        const minutes = parseInt(btn.dataset.minutes);
        
        // Apply to main form
        this.breakfastBreakInput.value = minutes;
        
        // Apply to popup form
        this.popupBreakfastBreak.value = minutes;
        
        // Update visual state
        document.querySelectorAll('.breakfast-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // Save settings
        this.saveSettings();
        
        // Recalculate if auto-calculate is enabled
        if (this.autoCalculateEndCheckbox.checked) {
            this.calculatePlannedEndTime();
        }
        this.calculate();
        
        // Visual feedback
        btn.style.transform = 'scale(0.95)';
        setTimeout(() => {
            btn.style.transform = '';
        }, 150);
    }

    applyLunchPreset(btn) {
        const minutes = parseInt(btn.dataset.minutes);
        
        // Apply to main form
        this.lunchBreakInput.value = minutes;
        
        // Apply to popup form
        this.popupLunchBreak.value = minutes;
        
        // Update visual state
        document.querySelectorAll('.lunch-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // Save settings
        this.saveSettings();
        
        // Recalculate if auto-calculate is enabled
        if (this.autoCalculateEndCheckbox.checked) {
            this.calculatePlannedEndTime();
        }
        this.calculate();
        
        // Visual feedback
        btn.style.transform = 'scale(0.95)';
        setTimeout(() => {
            btn.style.transform = '';
        }, 150);
    }

    updatePausePresetStates() {
        // Update breakfast preset states
        const currentBreakfast = parseInt(this.breakfastBreakInput.value);
        document.querySelectorAll('.breakfast-btn').forEach(btn => {
            const btnMinutes = parseInt(btn.dataset.minutes);
            btn.classList.toggle('active', btnMinutes === currentBreakfast);
        });
        
        // Update lunch preset states
        const currentLunch = parseInt(this.lunchBreakInput.value);
        document.querySelectorAll('.lunch-btn').forEach(btn => {
            const btnMinutes = parseInt(btn.dataset.minutes);
            btn.classList.toggle('active', btnMinutes === currentLunch);
        });
    }

    saveSettingsFromPopup() {
        // Apply popup settings to main form
        this.workHoursSelect.value = this.popupWorkHours.value;
        this.breakfastBreakInput.value = this.popupBreakfastBreak.value;
        this.lunchBreakInput.value = this.popupLunchBreak.value;
        this.autoCalculateEndCheckbox.checked = this.popupAutoCalculate.checked;
        this.autoPlusMinutesInput.value = this.popupAutoPlusMinutes.value;
        
        // Save weekly settings
        this.saveWeeklySchedule();
        
        // Handle auto-calculate change
        this.handleAutoCalculateChange(true); // skipSave=true während Settings-Anwendung
        
        // Save all settings (including weekly schedule checkbox)
        this.saveSettings();
        
        // Apply weekly schedule if enabled
        if (this.popupUseWeeklySchedule.checked) {
            this.setArrivalTimeFromWeeklySchedule();
        }
        
        // Recalculate
        this.calculate();
        
        // Close popup
        this.closeSettingsPopup();
        
        // Show feedback
        this.saveAllSettings();
    }

    saveAllSettings() {
        console.log('=== SAVE ALL SETTINGS START ===');
        
        // Speichere Haupteinstellungen
        this.saveSettings();
        
        // Speichere Weekly Schedule
        this.saveWeeklySchedule();
        
        // Speichere Theme und Color Scheme werden automatisch bei Änderung gespeichert
        
        this.showNotification('Einstellungen gespeichert!', 'success');
        console.log('=== SAVE ALL SETTINGS END ===');
    }

    resetAllSettings() {
        if (confirm('Möchten Sie wirklich alle Einstellungen zurücksetzen?')) {
            // Clear localStorage - nur tatsächlich verwendete Keys
            this.removeStorageItem('feierabendCalculatorSettings');
            this.removeStorageItem('weeklySchedule');
            this.removeStorageItem('theme');
            this.removeStorageItem('colorScheme');
            this.removeStorageItem('darkMode');
            
            // Reset to defaults
            this.setDefaultValues();
            this.loadSettingsIntoPopup();
            
            // Reset theme
            this.applyTheme('system');
            this.themeSystem.checked = true;
            
            this.showNotification('Einstellungen zurückgesetzt!', 'info');
        }
    }

    applyTheme(theme) {
        console.log('applyTheme called with:', theme);
        
        // Wenn kein Theme übergeben wird, lade es aus dem Storage
        if (!theme) {
            theme = this.getStorageItem('theme', 'system');
            console.log('Loaded theme from storage:', theme);
        }
        
        this.setStorageItem('theme', theme);
        console.log('Theme gespeichert:', theme);
        
        if (theme === 'system') {
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            console.log('System theme detected, prefers dark:', prefersDark);
            this.setDarkMode(prefersDark);
        } else {
            const isDark = theme === 'dark';
            console.log('Manual theme set to dark:', isDark);
            this.setDarkMode(isDark);
        }
        
        // Radio button setzen (falls vorhanden)
        const themeRadio = document.querySelector(`input[name="theme"][value="${theme}"]`);
        if (themeRadio) {
            themeRadio.checked = true;
            console.log('Theme radio button set to:', theme);
        } else {
            console.log('Theme radio button not found for:', theme);
        }
    }

    applyColorScheme(scheme) {
        console.log('applyColorScheme called with:', scheme);
        
        // Wenn kein Scheme übergeben wird, lade es aus dem Storage
        if (!scheme) {
            scheme = this.getStorageItem('colorScheme', 'default');
            console.log('Loaded color scheme from storage:', scheme);
        }
        
        this.setStorageItem('colorScheme', scheme);
        console.log('Color scheme gespeichert:', scheme);
        document.documentElement.setAttribute('data-color-scheme', scheme);
        
        // Radio button setzen (falls vorhanden)
        const colorRadio = document.querySelector(`input[name="colorScheme"][value="${scheme}"]`);
        if (colorRadio) {
            colorRadio.checked = true;
            console.log('Color scheme radio button set to:', scheme);
        } else {
            console.log('Color scheme radio button not found for:', scheme);
        }
        
        // Update theme-color for PWA based on current theme and color scheme
        const isDark = document.body.classList.contains('dark-mode');
        this.updateThemeColor(scheme, isDark);
    }

    updateThemeColor(scheme, isDark) {
        const themeColorMeta = document.querySelector('meta[name="theme-color"]');
        if (!themeColorMeta) return;
        
        if (isDark) {
            themeColorMeta.content = '#1a1a2e';
            return;
        }
        
        const colors = {
            default: '#667eea',
            ocean: '#2193b0',
            sunset: '#ff6b6b',
            forest: '#56ab2f',
            space: '#1e3c72',
            cherry: '#c0392b',
            party: '#ff6b6b'
        };
        
        themeColorMeta.content = colors[scheme] || colors.default;
    }

    setDarkMode(isDark) {
        document.body.classList.toggle('dark-mode', isDark);
        
        // Update theme-color for PWA
        const currentScheme = this.getStorageItem('colorScheme') || 'default';
        this.updateThemeColor(currentScheme, isDark);
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Add to body
        document.body.appendChild(notification);
        
        // Show with animation
        setTimeout(() => notification.classList.add('show'), 100);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    handleAutoCalculateChange(skipSave = false) {
        const isAutoCalculate = this.autoCalculateEndCheckbox.checked;
        
        if (isAutoCalculate) {
            this.plannedEndInput.classList.add('planned-end-disabled');
            this.plannedEndInput.readOnly = true;
            this.calculatePlannedEndTime();
        } else {
            this.plannedEndInput.classList.remove('planned-end-disabled');
            this.plannedEndInput.readOnly = false;
        }
        
        // Nur speichern, wenn nicht explizit übersprungen
        if (!skipSave) {
            this.saveSettings();
        }
        this.calculate();
    }

    handleTimeChange() {
        if (this.autoCalculateEndCheckbox.checked) {
            this.calculatePlannedEndTime();
        }
        this.calculate();
    }

    calculatePlannedEndTime() {
        if (!this.arrivalTimeInput || !this.arrivalTimeInput.value) return;
        if (!this.workHoursSelect || !this.breakfastBreakInput || !this.lunchBreakInput || !this.autoPlusMinutesInput) {
            console.warn('calculatePlannedEndTime: Nicht alle DOM-Elemente verfügbar');
            return;
        }

        const arrivalTime = this.parseTime(this.arrivalTimeInput.value);
        if (!arrivalTime) return;

        const workHours = parseInt(this.workHoursSelect.value) || 8; // Fallback hinzugefügt
        const totalBreakMinutes = (parseInt(this.breakfastBreakInput.value) || 0) + (parseInt(this.lunchBreakInput.value) || 0);
        const autoPlusMinutes = parseInt(this.autoPlusMinutesInput.value) || 0;
        
        const plannedEnd = new Date(arrivalTime);
        plannedEnd.setHours(plannedEnd.getHours() + workHours);
        plannedEnd.setMinutes(plannedEnd.getMinutes() + totalBreakMinutes + autoPlusMinutes);
        
        this.plannedEndInput.value = this.formatTimeForInput(plannedEnd);
        
        // Update auto plus minutes display
        this.updateAutoPlusDisplay();
    }

    updateAutoPlusDisplay() {
        const autoPlusMinutes = parseInt(this.autoPlusMinutesInput.value) || 0;
        
        if (autoPlusMinutes > 0) {
            this.autoPlusSummary.style.display = 'flex';
            this.autoPlusDisplay.textContent = `+${autoPlusMinutes} Min`;
        } else {
            this.autoPlusSummary.style.display = 'none';
        }
    }

    setupInputValidation() {
        // Validierung für Pausenzeiten
        this.breakfastBreakInput.addEventListener('input', () => this.validateBreakInput(this.breakfastBreakInput));
        this.lunchBreakInput.addEventListener('input', () => this.validateBreakInput(this.lunchBreakInput));
        
        // Spezielle Validierung für Überstunden im neuen Format
        this.overtimeInput.addEventListener('input', () => this.validateOvertimeInput());
        this.overtimeInput.addEventListener('blur', () => this.formatOvertimeInput());
        
        // Initial UI setup basierend auf Checkbox-Status
        this.handleAutoCalculateChange(true); // skipSave=true während Initialisierung
        
        // Zeitauswahl-Begrenzung einrichten
        this.setupTimeInputLimits();
    }

    formatOvertimeInput() {
        const value = this.overtimeInput.value.trim();
        if (!value || value === '0' || value === '') {
            this.overtimeInput.value = '0.00';
            return;
        }
        
        // Wenn nur eine Zahl eingegeben wurde, formatiere als X.00
        if (/^-?\d+$/.test(value)) {
            const num = parseInt(value);
            this.overtimeInput.value = `${num}.00`;
            return;
        }
        
        // Wenn Format X.Y eingegeben wurde, formatiere als X.YY
        if (/^-?\d+\.\d{1}$/.test(value)) {
            this.overtimeInput.value = value + '0';
            return;
        }
    }

    setupTimeInputLimits() {
        // Lösung: Spinner deaktiviert, nur manuelle Eingabe mit intelligenter Validierung
        const timeInputs = [this.arrivalTimeInput, this.plannedEndInput];
        
        timeInputs.forEach(input => {
            // Input-Event: Live-Validierung während der Eingabe
            input.addEventListener('input', (e) => {
                this.formatTimeInput(input);
            });
            
            // Keydown-Event: Intelligente Tastatur-Unterstützung
            input.addEventListener('keydown', (e) => {
                this.handleTimeKeydown(input, e);
            });
            
            // Blur-Event: Finale Formatierung beim Verlassen
            input.addEventListener('blur', (e) => {
                this.finalizeTimeInput(input);
            });
        });
    }

    handleTimeKeydown(input, e) {
        // Erlaube: Zahlen, NumPad, Navigation, Bearbeitung
        const allowed = /^[0-9]$/.test(e.key) ||  // Normale Zahlen 0-9
                       ['Backspace', 'Delete', 'Tab', 'Enter', 'ArrowLeft', 'ArrowRight'].includes(e.key) ||
                       e.ctrlKey || e.metaKey;  // Ctrl/Cmd Kombinationen
        
        if (!allowed) {
            e.preventDefault();
            return;
        }

        // Spezielle Behandlung für Pfeiltasten (Zeit ändern)
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault();
            this.adjustTimeWithArrows(input, e.key === 'ArrowUp');
        }
    }

    adjustTimeWithArrows(input, isUp) {
        const value = input.value;
        if (!value || value.length < 5) return;
        
        const [hours, minutes] = value.split(':').map(num => parseInt(num) || 0);
        const cursorPos = input.selectionStart;
        
        let newHours = hours;
        let newMinutes = minutes;
        
        if (cursorPos <= 2) {
            // Stunden anpassen (0-23, kein Loop)
            if (isUp) {
                newHours = Math.min(23, hours + 1);
            } else {
                newHours = Math.max(0, hours - 1);
            }
        } else {
            // Minuten anpassen (0-59, kein Loop)
            if (isUp) {
                newMinutes = Math.min(59, minutes + 1);
            } else {
                newMinutes = Math.max(0, minutes - 1);
            }
        }
        
        const newValue = `${newHours.toString().padStart(2, '0')}:${newMinutes.toString().padStart(2, '0')}`;
        input.value = newValue;
        
        // Cursor-Position beibehalten
        setTimeout(() => {
            input.setSelectionRange(cursorPos, cursorPos);
        }, 0);
        
        // Change-Event auslösen
        input.dispatchEvent(new Event('change', { bubbles: true }));
    }

    formatTimeInput(input) {
        let value = input.value;
        if (!value) return;
        
        // Entferne alle Zeichen außer Zahlen
        const numbersOnly = value.replace(/\D/g, '');
        
        if (numbersOnly.length >= 1) {
            let formatted = '';
            
            if (numbersOnly.length <= 2) {
                // Nur Stunden eingegeben
                formatted = numbersOnly;
            } else if (numbersOnly.length <= 4) {
                // Stunden und Minuten
                const hours = numbersOnly.substring(0, 2);
                const minutes = numbersOnly.substring(2);
                formatted = hours + ':' + minutes;
            } else {
                // Mehr als 4 Ziffern - kürze auf 4
                const hours = numbersOnly.substring(0, 2);
                const minutes = numbersOnly.substring(2, 4);
                formatted = hours + ':' + minutes;
            }
            
            input.value = formatted;
        }
    }

    finalizeTimeInput(input) {
        let value = input.value;
        if (!value) return;
        
        // Entferne alles außer Zahlen und Doppelpunkt
        value = value.replace(/[^\d:]/g, '');
        
        // Wenn kein Doppelpunkt, füge einen hinzu
        if (!value.includes(':')) {
            if (value.length <= 2) {
                value = value.padStart(2, '0') + ':00';
            } else {
                value = value.substring(0, 2) + ':' + value.substring(2).padStart(2, '0');
            }
        }
        
        const parts = value.split(':');
        if (parts.length >= 2) {
            let hours = parseInt(parts[0]) || 0;
            let minutes = parseInt(parts[1]) || 0;
            
            // Strenge Begrenzung
            hours = Math.max(0, Math.min(23, hours));
            minutes = Math.max(0, Math.min(59, minutes));
            
            const final = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
            input.value = final;
        }
    }

    validateTimeInput(input) {
        const value = input.value;
        if (!value) return true;

        const timeRegex = /^([0-1]?[0-9]|2[0-3]):([0-5][0-9])$/;
        if (!timeRegex.test(value)) {
            this.showInputError(input, 'Bitte geben Sie eine gültige Zeit ein (HH:MM)');
            return false;
        }
        
        this.clearInputError(input);
        return true;
    }

    validateBreakInput(input) {
        const value = parseInt(input.value);
        if (isNaN(value) || value < 0 || value > 240) {
            this.showInputError(input, 'Pausenzeit muss zwischen 0 und 240 Minuten liegen');
            return false;
        }
        
        this.clearInputError(input);
        return true;
    }

    validateOvertimeInput() {
        const value = this.overtimeInput.value.trim();
        
        // Erlaube leeren Wert
        if (!value) {
            this.overtimeInput.value = '0.00';
            this.clearInputError(this.overtimeInput);
            return true;
        }
        
        // Regex für Industriestunden: optional minus, Zahlen, Punkt, zwei Ziffern
        const overtimeRegex = /^-?\d+\.\d{2}$/;
        if (!overtimeRegex.test(value)) {
            this.showInputError(this.overtimeInput, 'Format: Industriestunden (z.B. -2.75 oder 1.25)');
            return false;
        }
        
        const numValue = parseFloat(value);
        
        // Validiere Bereich (-99.99 bis +99.99)
        if (Math.abs(numValue) > 99.99) {
            this.showInputError(this.overtimeInput, 'Überstunden müssen zwischen -99.99 und 99.99 Stunden liegen');
            return false;
        }
        
        this.clearInputError(this.overtimeInput);
        return true;
    }

    parseOvertimeToMinutes() {
        const value = this.overtimeInput.value.trim();
        if (!value || value === '0.00') return 0;
        
        const industrialHours = parseFloat(value);
        // Konvertiere Industriestunden zu Minuten: 1.75h = 1h 45min = 105 Minuten
        const totalMinutes = Math.round(industrialHours * 60);
        
        return totalMinutes;
    }

    formatMinutesToOvertime(minutes) {
        // Konvertiere Minuten zu Industriestunden: 105 Minuten = 1.75h
        const industrialHours = minutes / 60;
        
        // Formatiere auf 2 Dezimalstellen
        const formatted = Math.abs(industrialHours).toFixed(2);
        return industrialHours < 0 ? `-${formatted}` : formatted;
    }

    showInputError(input, message) {
        this.clearInputError(input);
        
        input.style.borderColor = '#f56565';
        input.style.backgroundColor = '#fed7d7';
        
        const errorElement = document.createElement('div');
        errorElement.className = 'input-error';
        errorElement.textContent = message;
        errorElement.style.color = '#f56565';
        errorElement.style.fontSize = '0.8rem';
        errorElement.style.marginTop = '4px';
        
        input.parentNode.appendChild(errorElement);
    }

    clearInputError(input) {
        input.style.borderColor = '';
        input.style.backgroundColor = '';
        
        const existingError = input.parentNode.querySelector('.input-error');
        if (existingError) {
            existingError.remove();
        }
    }

    showValidationError(message) {
        // Entferne vorherige Fehlermeldungen
        this.clearValidationError();
        
        const errorDiv = document.createElement('div');
        errorDiv.id = 'validation-error';
        errorDiv.className = 'validation-error';
        errorDiv.innerHTML = `
            <span style="color: #f56565; font-weight: 500;">⚠️ ${message}</span>
        `;
        errorDiv.style.cssText = `
            background: #fed7d7;
            border: 1px solid #f56565;
            border-radius: 8px;
            padding: 12px;
            margin: 20px 0;
            text-align: center;
        `;
        
        const resultsSection = document.querySelector('.results-section');
        resultsSection.insertBefore(errorDiv, resultsSection.firstChild);
    }

    clearValidationError() {
        const existingError = document.getElementById('validation-error');
        if (existingError) {
            existingError.remove();
        }
    }

    initializeElements() {
        // Input elements
        this.arrivalTimeInput = document.getElementById('arrival-time');
        this.setCurrentTimeButton = document.getElementById('set-current-time');
        this.plannedEndInput = document.getElementById('planned-end');
        this.autoCalculateEndCheckbox = document.getElementById('auto-calculate-end');
        this.overtimeInput = document.getElementById('overtime');
        this.workHoursSelect = document.getElementById('work-hours');
        this.breakfastBreakInput = document.getElementById('breakfast-break');
        this.lunchBreakInput = document.getElementById('lunch-break');
        this.autoPlusMinutesInput = document.getElementById('auto-plus-minutes');

        // Settings Elements
        this.settingsBtn = document.getElementById('settingsBtn');
        this.settingsOverlay = document.getElementById('settingsOverlay');
        this.closeSettings = document.getElementById('closeSettings');
        this.saveSettings = document.getElementById('saveSettings');
        this.resetSettings = document.getElementById('resetSettings');
        
        // Theme Elements
        this.themeLight = document.getElementById('themeLight');
        this.themeDark = document.getElementById('themeDark');
        this.themeSystem = document.getElementById('themeSystem');
        
        // Color Scheme Elements
        this.colorDefault = document.getElementById('colorDefault');
        this.colorOcean = document.getElementById('colorOcean');
        this.colorSunset = document.getElementById('colorSunset');
        this.colorForest = document.getElementById('colorForest');
        this.colorSpace = document.getElementById('colorSpace');
        this.colorCherry = document.getElementById('colorCherry');
        this.colorParty = document.getElementById('colorParty');
        
        // Popup Settings Elements
        this.popupWorkHours = document.getElementById('popup-work-hours');
        this.popupBreakfastBreak = document.getElementById('popup-breakfast-break');
        this.popupLunchBreak = document.getElementById('popup-lunch-break');
        this.popupAutoCalculate = document.getElementById('popup-auto-calculate');
        this.popupAutoPlusMinutes = document.getElementById('popup-auto-plus-minutes');
        this.popupUseWeeklySchedule = document.getElementById('popup-use-weekly-schedule');

        // Weekly Schedule Elements
        this.startTimeMonday = document.getElementById('start-time-monday');
        this.startTimeTuesday = document.getElementById('start-time-tuesday');
        this.startTimeWednesday = document.getElementById('start-time-wednesday');
        this.startTimeThursday = document.getElementById('start-time-thursday');
        this.startTimeFriday = document.getElementById('start-time-friday');

        // Reduction Popup Elements
        this.reductionBtn = document.getElementById('reductionBtn');
        this.reductionOverlay = document.getElementById('reductionOverlay');
        this.closeReduction = document.getElementById('closeReduction');
        this.closeReductionFooter = document.getElementById('closeReductionFooter');
        this.negativeHoursPopup = document.getElementById('negative-hours-popup');
        this.dailyExtraMinutesPopup = document.getElementById('daily-extra-minutes-popup');
        this.fridayReducedPopup = document.getElementById('friday-reduced-popup');
        this.fridayReductionMinutesPopup = document.getElementById('friday-reduction-minutes-popup');
        this.fridayReductionGroup = document.getElementById('friday-reduction-group');
        this.calculateReductionPlanPopup = document.getElementById('calculateReductionPlanPopup');
        this.reductionResultsPopup = document.getElementById('reductionResultsPopup');
        this.workDaysNeededPopup = document.getElementById('workDaysNeededPopup');
        this.calendarTimePopup = document.getElementById('calendarTimePopup');
        this.completionDatePopup = document.getElementById('completionDatePopup');
        this.totalExtraHoursPopup = document.getElementById('totalExtraHoursPopup');
        this.calendarTime = document.getElementById('calendarTime');
        this.completionDate = document.getElementById('completionDate');
        this.totalExtraHours = document.getElementById('totalExtraHours');

        // Main settings elements (remove the old weekly schedule checkbox)
        // this.useWeeklySchedule is now in popup only

        // Result elements
        this.timeRemainingElement = document.getElementById('time-remaining');
        this.calculatedEndTimeElement = document.getElementById('calculated-end-time');
        this.plannedCountdownElement = document.getElementById('planned-countdown');
        this.progressFillElement = document.getElementById('progress-fill');
        this.totalWorkTimeElement = document.getElementById('total-work-time');
        this.totalBreakTimeElement = document.getElementById('total-break-time');
        this.overtimeAfterElement = document.getElementById('overtime-after');
        this.autoPlusSummary = document.getElementById('auto-plus-summary');
        this.autoPlusDisplay = document.getElementById('auto-plus-display');
        this.weeklyScheduleIndicator = document.getElementById('weekly-schedule-indicator');
        
        // Fullscreen elements
        this.fullscreenOverlay = document.getElementById('fullscreenOverlay');
        this.fullscreenTime = document.getElementById('fullscreen-time');
        this.fullscreenLabel = document.getElementById('fullscreen-label');
        this.fullscreenTitle = document.getElementById('fullscreen-title');
        this.closeFullscreen = document.getElementById('closeFullscreen');
        this.zoomMainCountdown = document.getElementById('zoom-main-countdown');
        this.zoomPlannedCountdown = document.getElementById('zoom-planned-countdown');
    }

    attachEventListeners() {
        // Input change listeners
        this.arrivalTimeInput.addEventListener('change', () => {
            // Verstecke den Wochenplan-Indicator bei manueller Eingabe
            this.hideWeeklyScheduleIndicator();
            this.handleTimeChange();
        });
        
        if (this.setCurrentTimeButton) {
            this.setCurrentTimeButton.addEventListener('click', () => {
                console.log('Jetzt-Button geklickt');
                this.setCurrentTimeAsArrival();
            });
        } else {
            console.error('Jetzt-Button (set-current-time) nicht gefunden!');
        }
        
        this.plannedEndInput.addEventListener('change', () => this.calculate());
        this.autoCalculateEndCheckbox.addEventListener('change', () => this.handleAutoCalculateChange());
        this.overtimeInput.addEventListener('input', () => this.calculate());
        this.workHoursSelect.addEventListener('change', () => {
            this.saveSettings();
            this.handleTimeChange();
        });
        this.breakfastBreakInput.addEventListener('input', () => {
            this.saveSettings();
            this.handleTimeChange();
        });
        this.lunchBreakInput.addEventListener('input', () => {
            this.saveSettings();
            this.handleTimeChange();
        });
        this.autoPlusMinutesInput.addEventListener('input', () => {
            this.saveSettings();
            this.handleTimeChange();
        });

        // Popup Settings Event Listeners für Synchronisation
        if (this.popupWorkHours) {
            this.popupWorkHours.addEventListener('change', () => {
                this.workHoursSelect.value = this.popupWorkHours.value;
                this.saveSettings();
                this.handleTimeChange();
            });
        }
        
        if (this.popupBreakfastBreak) {
            this.popupBreakfastBreak.addEventListener('input', () => {
                this.breakfastBreakInput.value = this.popupBreakfastBreak.value;
                this.saveSettings();
                this.handleTimeChange();
            });
        }
        
        if (this.popupLunchBreak) {
            this.popupLunchBreak.addEventListener('input', () => {
                this.lunchBreakInput.value = this.popupLunchBreak.value;
                this.saveSettings();
                this.handleTimeChange();
            });
        }
        
        if (this.popupAutoPlusMinutes) {
            this.popupAutoPlusMinutes.addEventListener('input', () => {
                this.autoPlusMinutesInput.value = this.popupAutoPlusMinutes.value;
                this.saveSettings();
                this.handleTimeChange();
                console.log('Auto Plus Minutes updated:', this.popupAutoPlusMinutes.value);
            });
        }
        
        if (this.popupAutoCalculate) {
            this.popupAutoCalculate.addEventListener('change', () => {
                this.autoCalculateEndCheckbox.checked = this.popupAutoCalculate.checked;
                this.saveSettings();
                this.handleAutoCalculateChange();
            });
        }
        
        if (this.popupUseWeeklySchedule) {
            this.popupUseWeeklySchedule.addEventListener('change', () => {
                this.saveSettings();
                console.log('Weekly schedule toggle:', this.popupUseWeeklySchedule.checked);
                
                // Wenn aktiviert, sofort die Ankunftszeit aus dem Wochenplan setzen
                if (this.popupUseWeeklySchedule.checked) {
                    this.setArrivalTimeFromWeeklySchedule();
                } else {
                    // Wenn deaktiviert, setze die Standard-Zeit
                    this.setCurrentTimeRoundedDown();
                }
            });
        }

        // Settings Event Listeners
        if (this.settingsBtn) {
            this.settingsBtn.addEventListener('click', () => this.openSettings());
        } else {
            console.error('Settings button not found!');
        }
        
        if (this.closeSettings) {
            this.closeSettings.addEventListener('click', () => this.closeSettingsPopup());
        }
        
        if (this.settingsOverlay) {
            this.settingsOverlay.addEventListener('click', (e) => {
                if (e.target === this.settingsOverlay) this.closeSettingsPopup();
            });
        }
        
        // Theme change listeners
        [this.themeLight, this.themeDark, this.themeSystem].forEach(radio => {
            radio.addEventListener('change', (e) => {
                if (e.target.checked) {
                    this.applyTheme(e.target.value);
                }
            });
        });
        
        // Color scheme change listeners
        [this.colorDefault, this.colorOcean, this.colorSunset, this.colorForest, this.colorSpace, this.colorCherry, this.colorParty].forEach(radio => {
            radio.addEventListener('change', (e) => {
                if (e.target.checked) {
                    this.applyColorScheme(e.target.value);
                }
            });
        });
        
        // Pause preset buttons
        document.querySelectorAll('.breakfast-btn').forEach(btn => {
            btn.addEventListener('click', () => this.applyBreakfastPreset(btn));
        });
        
        document.querySelectorAll('.lunch-btn').forEach(btn => {
            btn.addEventListener('click', () => this.applyLunchPreset(btn));
        });
        
        // Settings actions
        this.saveSettings.addEventListener('click', () => this.saveSettingsFromPopup());
        this.resetSettings.addEventListener('click', () => this.resetAllSettings());
        
        // Weekly schedule event listeners
        [this.startTimeMonday, this.startTimeTuesday, this.startTimeWednesday, 
         this.startTimeThursday, this.startTimeFriday].forEach(input => {
            if (input) {
                input.addEventListener('change', () => {
                    this.saveWeeklySchedule();
                    // Wenn Weekly Schedule aktiviert ist, aktualisiere die Ankunftszeit sofort
                    if (this.popupUseWeeklySchedule && this.popupUseWeeklySchedule.checked) {
                        this.setArrivalTimeFromWeeklySchedule();
                    }
                });
            }
        });
        
        // Reduction Popup Event Listeners
        this.reductionBtn.addEventListener('click', () => this.openReductionPopup());
        this.closeReduction.addEventListener('click', () => this.closeReductionPopup());
        this.closeReductionFooter.addEventListener('click', () => this.closeReductionPopup());
        this.calculateReductionPlanPopup.addEventListener('click', () => this.calculateOvertimeReductionPopup());
        
        // Friday reduction checkbox listener
        this.fridayReducedPopup.addEventListener('change', () => {
            if (this.fridayReducedPopup.checked) {
                this.fridayReductionGroup.style.display = 'block';
            } else {
                this.fridayReductionGroup.style.display = 'none';
            }
        });
        
        this.reductionOverlay.addEventListener('click', (e) => {
            if (e.target === this.reductionOverlay) this.closeReductionPopup();
        });
        
        // Escape key to close
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (this.settingsOverlay.classList.contains('active')) {
                    this.closeSettingsPopup();
                }
                if (this.reductionOverlay.classList.contains('active')) {
                    this.closeReductionPopup();
                }
                if (this.fullscreenOverlay.classList.contains('active')) {
                    this.closeFullscreenCountdown();
                }
            }
        });
        
        // Fullscreen countdown event listeners
        if (this.zoomMainCountdown) {
            this.zoomMainCountdown.addEventListener('click', () => this.openFullscreenCountdown('main'));
        }
        
        if (this.zoomPlannedCountdown) {
            this.zoomPlannedCountdown.addEventListener('click', () => this.openFullscreenCountdown('planned'));
        }
        
        if (this.closeFullscreen) {
            this.closeFullscreen.addEventListener('click', () => this.closeFullscreenCountdown());
        }
        
        if (this.fullscreenOverlay) {
            this.fullscreenOverlay.addEventListener('click', (e) => {
                if (e.target === this.fullscreenOverlay) this.closeFullscreenCountdown();
            });
        }
        
        // System theme change listener
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            const currentTheme = this.getStorageItem('theme') || 'system';
            if (currentTheme === 'system') {
                this.setDarkMode(e.matches);
            }
        });
    }

    setDefaultValues() {
        // Nur Ankunftszeit setzen, wenn sie noch leer ist
        if (!this.arrivalTimeInput.value) {
            console.log('🕐 Ankunftszeit ist leer - setze Default-Werte');
            
            // Prüfe ob wöchentliche Ankunftszeiten verwendet werden sollen
            const savedSettings = this.getStorageItem('feierabendCalculatorSettings');
            let useWeeklySchedule = false;
            
            if (savedSettings) {
                try {
                    const settings = JSON.parse(savedSettings);
                    useWeeklySchedule = settings.useWeeklySchedule || false;
                    console.log('Weekly schedule setting:', useWeeklySchedule);
                } catch (e) {
                    console.error('Fehler beim Laden der Weekly Schedule Einstellung:', e);
                }
            }
            
            if (useWeeklySchedule) {
                this.setArrivalTimeFromWeeklySchedule();
            } else {
                this.setCurrentTimeRoundedDown();
            }
        } else {
            console.log('🕐 Ankunftszeit bereits gesetzt:', this.arrivalTimeInput.value);
        }

        // Geplanten Feierabend nur berechnen, wenn automatische Berechnung aktiviert ist
        if (this.autoCalculateEndCheckbox.checked) {
            this.calculatePlannedEndTime();
        }
    }

    setArrivalTimeFromWeeklySchedule() {
        const today = new Date();
        const dayOfWeek = today.getDay(); // 0 = Sonntag, 1 = Montag, ..., 6 = Samstag
        
        console.log('setArrivalTimeFromWeeklySchedule - Heute ist:', ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'][dayOfWeek]);
        
        // Wenn heute Wochenende ist, verwende abgerundete aktuelle Zeit
        if (dayOfWeek === 0 || dayOfWeek === 6) {
            console.log('Wochenende erkannt - verwende Standard-Zeit');
            this.setCurrentTimeRoundedDown();
            return;
        }
        
        const weeklySchedule = this.getStorageItem('weeklySchedule');
        let schedule = {};
        
        if (weeklySchedule) {
            try {
                schedule = JSON.parse(weeklySchedule);
                console.log('Weekly Schedule geladen:', schedule);
            } catch (e) {
                console.error('Fehler beim Laden des Weekly Schedule:', e);
            }
        } else {
            console.log('Keine Weekly Schedule Daten gefunden');
        }
        
        const dayMap = {
            1: schedule.mondayStart || '08:00',
            2: schedule.tuesdayStart || '08:00',
            3: schedule.wednesdayStart || '08:00',
            4: schedule.thursdayStart || '08:00',
            5: schedule.fridayStart || '08:00'
        };
        
        const scheduledTime = dayMap[dayOfWeek];
        console.log('Geplante Startzeit für heute:', scheduledTime);
        
        if (scheduledTime && scheduledTime !== '' && scheduledTime !== '08:00') {
            this.arrivalTimeInput.value = scheduledTime;
            console.log('✅ Ankunftszeit aus Wochenplan gesetzt:', scheduledTime);
            
            // Zeige den Wochenplan-Indicator
            this.showWeeklyScheduleIndicator();
            
            // Trigger recalculation
            this.handleTimeChange();
        } else {
            console.log('❌ Keine spezifische Zeit für heute oder Standard 08:00 - verwende Standard-Zeit');
            this.setCurrentTimeRoundedDown();
        }
    }

    setCurrentTimeRoundedDown() {
        console.log('setCurrentTimeRoundedDown aufgerufen (Standard-Verhalten)');
        const now = new Date();
        
        // Runde IMMER auf die letzte Viertelstunde ab
        const currentMinutes = now.getMinutes();
        const roundedMinutes = Math.floor(currentMinutes / 15) * 15;
        
        now.setMinutes(roundedMinutes, 0, 0);
        
        // Setze die abgerundete Zeit
        const timeString = this.formatTimeForInput(now);
        this.arrivalTimeInput.value = timeString;
        console.log('Standard-Ankunftszeit gesetzt auf:', timeString, '(abgerundet auf letzte Viertelstunde)');
        
        // Verstecke den Wochenplan-Indicator
        this.hideWeeklyScheduleIndicator();
        
        // Trigger recalculation
        this.handleTimeChange();
    }

    showWeeklyScheduleIndicator() {
        if (this.weeklyScheduleIndicator) {
            this.weeklyScheduleIndicator.style.display = 'flex';
        }
    }

    hideWeeklyScheduleIndicator() {
        if (this.weeklyScheduleIndicator) {
            this.weeklyScheduleIndicator.style.display = 'none';
        }
    }

    setCurrentTimeAsArrival() {
        console.log('setCurrentTimeAsArrival aufgerufen (Jetzt-Button - exakte Zeit)');
        const now = new Date();
        
        // Setze die EXAKTE aktuelle Zeit (ohne Rundung)
        const timeString = this.formatTimeForInput(now);
        this.arrivalTimeInput.value = timeString;
        console.log('Exakte Ankunftszeit gesetzt auf:', timeString, '(ungekürzt)');
        
        // Verstecke den Wochenplan-Indicator, da manuelle Zeit gesetzt wurde
        this.hideWeeklyScheduleIndicator();
        
        // Trigger recalculation
        this.handleTimeChange();
    }

    saveSettings() {
        // Prüfe ob alle benötigten Elemente verfügbar sind
        if (!this.workHoursSelect || !this.breakfastBreakInput || !this.lunchBreakInput || 
            !this.autoCalculateEndCheckbox || !this.autoPlusMinutesInput) {
            console.warn('SaveSettings: Nicht alle DOM-Elemente verfügbar, speichere nicht');
            return;
        }
        
        const settings = {
            workHours: this.workHoursSelect.value,
            breakfastBreak: this.breakfastBreakInput.value,
            lunchBreak: this.lunchBreakInput.value,
            autoCalculateEnd: this.autoCalculateEndCheckbox.checked,
            useWeeklySchedule: this.popupUseWeeklySchedule ? this.popupUseWeeklySchedule.checked : false,
            autoPlusMinutes: this.autoPlusMinutesInput.value
        };
        this.setStorageItem('feierabendCalculatorSettings', JSON.stringify(settings));
        console.log('Einstellungen gespeichert:', settings);
    }

    loadSettings() {
        console.log('=== LOAD SETTINGS START ===');
        const savedSettings = this.getStorageItem('feierabendCalculatorSettings');
        console.log('Lade Einstellungen - Raw Data:', savedSettings);
        
        if (savedSettings) {
            try {
                const settings = JSON.parse(savedSettings);
                console.log('Parsed Settings:', settings);
                
                this.workHoursSelect.value = settings.workHours || '8';
                this.breakfastBreakInput.value = settings.breakfastBreak || '15';
                this.lunchBreakInput.value = settings.lunchBreak || '30';
                this.autoCalculateEndCheckbox.checked = settings.autoCalculateEnd !== false; // Default: true
                this.autoPlusMinutesInput.value = settings.autoPlusMinutes || '0';
                
                console.log('✅ Plusminuten auf Hauptfeld gesetzt:', this.autoPlusMinutesInput.value);
                
                // Auch die Popup-Felder synchronisieren
                if (this.popupWorkHours) this.popupWorkHours.value = settings.workHours || '8';
                if (this.popupBreakfastBreak) this.popupBreakfastBreak.value = settings.breakfastBreak || '15';
                if (this.popupLunchBreak) this.popupLunchBreak.value = settings.lunchBreak || '30';
                if (this.popupAutoCalculate) this.popupAutoCalculate.checked = settings.autoCalculateEnd !== false;
                if (this.popupAutoPlusMinutes) this.popupAutoPlusMinutes.value = settings.autoPlusMinutes || '0';
                if (this.popupUseWeeklySchedule) this.popupUseWeeklySchedule.checked = settings.useWeeklySchedule || false;
                
                console.log('✅ Popup Plusminuten gesetzt:', this.popupAutoPlusMinutes ? this.popupAutoPlusMinutes.value : 'N/A');
                console.log('📅 Weekly Schedule Checkbox:', this.popupUseWeeklySchedule ? this.popupUseWeeklySchedule.checked : 'N/A');
                
                console.log('Settings applied to UI elements including popup fields');
                
                // UI entsprechend der Einstellung anpassen (ohne zu speichern)
                this.handleAutoCalculateChange(true);
                console.log('Einstellungen geladen:', settings);
            } catch (e) {
                console.error('Fehler beim Parsen der Einstellungen:', e);
            }
        } else {
            console.log('Keine gespeicherten Einstellungen gefunden - verwende Defaults');
        }
        
        // Lade wöchentliche Einstellungen
        console.log('Lade wöchentliche Einstellungen...');
        this.loadWeeklySchedule();
        
        // Theme und Color Scheme laden
        console.log('Lade Theme und Color Scheme...');
        this.applyTheme();
        this.applyColorScheme();
        
        console.log('=== LOAD SETTINGS END ===');
    }

    parseTime(timeString) {
        // Validierung der Zeitangabe
        if (!timeString || !timeString.includes(':')) {
            return null;
        }
        
        const [hours, minutes] = timeString.split(':').map(num => parseInt(num));
        
        // Plausibilitätsprüfung
        if (isNaN(hours) || isNaN(minutes) || 
            hours < 0 || hours > 23 || 
            minutes < 0 || minutes > 59) {
            return null;
        }
        
        const date = new Date();
        date.setHours(hours, minutes, 0, 0);
        return date;
    }

    formatTimeForInput(date) {
        return date.toTimeString().slice(0, 5);
    }

    formatTime(date) {
        return date.toLocaleTimeString('de-DE', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
    }

    formatDuration(minutes) {
        const totalSeconds = Math.abs(minutes * 60);
        const hours = Math.floor(totalSeconds / 3600);
        const mins = Math.floor((totalSeconds % 3600) / 60);
        const secs = Math.floor(totalSeconds % 60);
        const sign = minutes < 0 ? '-' : '';
        return `${sign}${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    formatDurationFromSeconds(totalSeconds) {
        const hours = Math.floor(Math.abs(totalSeconds) / 3600);
        const mins = Math.floor((Math.abs(totalSeconds) % 3600) / 60);
        const secs = Math.floor(Math.abs(totalSeconds) % 60);
        const sign = totalSeconds < 0 ? '-' : '';
        return `${sign}${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    calculate() {
        if (!this.arrivalTimeInput || !this.plannedEndInput || 
            !this.arrivalTimeInput.value || !this.plannedEndInput.value) {
            this.clearResults();
            return;
        }

        try {
            const arrivalTime = this.parseTime(this.arrivalTimeInput.value);
            const plannedEndTime = this.parseTime(this.plannedEndInput.value);
            
            // Validierung der geparsten Zeiten
            if (!arrivalTime || !plannedEndTime) {
                this.showValidationError('Bitte geben Sie gültige Uhrzeiten ein (HH:MM)');
                this.clearResults();
                return;
            }
            
            // Logische Validierung: Ankunft sollte vor geplantem Ende sein
            if (arrivalTime >= plannedEndTime) {
                this.showValidationError('Die Ankunftszeit muss vor dem geplanten Feierabend liegen');
                this.clearResults();
                return;
            }
            
            this.clearValidationError();
            
            const currentOvertime = this.parseOvertimeToMinutes();
            const workHours = parseInt(this.workHoursSelect.value);
            const breakfastBreak = parseInt(this.breakfastBreakInput.value) || 0;
            const lunchBreak = parseInt(this.lunchBreakInput.value) || 0;
            const totalBreakMinutes = breakfastBreak + lunchBreak;

            // Berechne die tatsächliche Arbeitszeit (ohne Pausen)
            const plannedWorkMinutes = (plannedEndTime - arrivalTime) / 1000 / 60 - totalBreakMinutes;
            const requiredWorkMinutes = workHours * 60;

            // Berechne den tatsächlichen Feierabend unter Berücksichtigung der Überstunden
            const adjustedWorkMinutes = requiredWorkMinutes - currentOvertime;
            const actualEndTime = new Date(arrivalTime);
            actualEndTime.setMinutes(actualEndTime.getMinutes() + adjustedWorkMinutes + totalBreakMinutes);

            // Berechne verbleibende Zeit bis zum geplanten Feierabend
            const now = new Date();
            const plannedTimeRemainingSeconds = (plannedEndTime - now) / 1000;
            
            // Berechne verbleibende Zeit bis zum tatsächlichen Feierabend
            const timeRemainingSeconds = (actualEndTime - now) / 1000;

            // Berechne Überstunden nach Feierabend
            const overtimeAfterMinutes = plannedWorkMinutes - requiredWorkMinutes + currentOvertime;

            // Berechne Fortschritt basierend auf geplantem Feierabend
            const workStartTime = new Date(arrivalTime);
            const totalPlannedWorkDayMinutes = (plannedEndTime - workStartTime) / 1000 / 60;
            const elapsedMinutes = (now - workStartTime) / 1000 / 60;
            const progressPercentage = Math.max(0, Math.min(100, (elapsedMinutes / totalPlannedWorkDayMinutes) * 100));

            const result = {
                timeRemainingSeconds,
                plannedTimeRemainingSeconds,
                actualEndTime,
                plannedEndTime,
                endTime: actualEndTime, // Hauptcountdown basiert auf tatsächlichem Feierabend
                plannedWorkMinutes,
                totalBreakMinutes,
                overtimeAfterMinutes,
                progressPercentage
            };

            // Speichere Ergebnis für Live-Updates
            this.lastCalculationResult = result;

            this.updateDisplay(result);

            // Update auto plus minutes display
            this.updateAutoPlusDisplay();

        } catch (error) {
            console.error('Berechnungsfehler:', error);
            this.showValidationError('Ein Fehler ist bei der Berechnung aufgetreten');
            this.clearResults();
        }
    }

    updateDisplay(data) {
        const {
            timeRemainingSeconds,
            plannedTimeRemainingSeconds,
            actualEndTime,
            plannedEndTime,
            plannedWorkMinutes,
            totalBreakMinutes,
            overtimeAfterMinutes,
            progressPercentage
        } = data;

        // Verbleibende Zeit bis tatsächlicher Feierabend
        const timeRemainingElement = this.timeRemainingElement.querySelector('.time-value');
        if (timeRemainingSeconds > 0) {
            timeRemainingElement.textContent = this.formatDurationFromSeconds(timeRemainingSeconds);
            timeRemainingElement.className = 'time-value';
        } else {
            timeRemainingElement.textContent = 'Feierabend!';
            timeRemainingElement.className = 'time-value status-positive';
        }

        // Countdown bis geplanter Feierabend - korrigierte Logik
        const plannedCountdownElement = this.plannedCountdownElement.querySelector('.countdown-value');
        if (plannedTimeRemainingSeconds > 0) {
            plannedCountdownElement.textContent = this.formatDurationFromSeconds(plannedTimeRemainingSeconds);
            plannedCountdownElement.className = 'countdown-value';
            
            // Färbung basierend auf Status
            if (plannedTimeRemainingSeconds <= 1800) { // 30 Minuten
                plannedCountdownElement.className = 'countdown-value status-warning';
            } else if (plannedTimeRemainingSeconds <= 3600) { // 60 Minuten
                plannedCountdownElement.className = 'countdown-value status-warning';
            }
        } else {
            plannedCountdownElement.textContent = 'Erreicht!';
            plannedCountdownElement.className = 'countdown-value status-positive';
        }

        // Tatsächlicher Feierabend
        const endTimeElement = this.calculatedEndTimeElement.querySelector('.end-time-value');
        endTimeElement.textContent = this.formatTime(actualEndTime);

        // Fortschrittsbalken
        this.progressFillElement.style.width = `${progressPercentage}%`;

        // Arbeitszusammenfassung
        this.totalWorkTimeElement.textContent = this.formatDuration(plannedWorkMinutes);
        this.totalBreakTimeElement.textContent = this.formatDuration(totalBreakMinutes);

        // Überstunden nach Feierabend
        this.overtimeAfterElement.textContent = this.formatMinutesToOvertime(overtimeAfterMinutes);
        if (overtimeAfterMinutes > 0) {
            this.overtimeAfterElement.className = 'summary-value status-positive';
        } else if (overtimeAfterMinutes < 0) {
            this.overtimeAfterElement.className = 'summary-value status-negative';
        } else {
            this.overtimeAfterElement.className = 'summary-value';
        }

        // Statusfarben für bessere Visualisierung basierend auf geplantem Feierabend
        this.updateStatusColors(plannedTimeRemainingSeconds, progressPercentage);
    }

    updateStatusColors(plannedTimeRemainingSeconds, progressPercentage) {
        const progressFill = this.progressFillElement;
        
        // Farbgebung basierend auf geplantem Feierabend und Fortschritt
        if (plannedTimeRemainingSeconds <= 0) {
            // Geplanter Feierabend erreicht
            progressFill.style.background = 'linear-gradient(90deg, #48bb78, #38a169)';
        } else if (progressPercentage >= 90) {
            // Fast am geplanten Feierabend
            progressFill.style.background = 'linear-gradient(90deg, #48bb78, #38a169)';
        } else if (progressPercentage >= 75) {
            // 75% des geplanten Arbeitstages geschafft
            progressFill.style.background = 'linear-gradient(90deg, #ecc94b, #d69e2e)';
        } else if (progressPercentage >= 50) {
            // Hälfte des geplanten Arbeitstages geschafft
            progressFill.style.background = 'linear-gradient(90deg, #4299e1, #3182ce)';
        } else {
            // Früh am Tag
            progressFill.style.background = 'linear-gradient(90deg, #667eea, #764ba2)';
        }
    }

    clearResults() {
        if (!this.timeRemainingElement || !this.calculatedEndTimeElement || !this.plannedCountdownElement ||
            !this.progressFillElement || !this.totalWorkTimeElement || !this.totalBreakTimeElement ||
            !this.overtimeAfterElement) {
            console.warn('clearResults: Nicht alle DOM-Elemente verfügbar');
            return;
        }
        
        this.timeRemainingElement.querySelector('.time-value').textContent = '--:--';
        this.calculatedEndTimeElement.querySelector('.end-time-value').textContent = '--:--';
        this.plannedCountdownElement.querySelector('.countdown-value').textContent = '--:--';
        this.progressFillElement.style.width = '0%';
        this.totalWorkTimeElement.textContent = '--:--';
        this.totalBreakTimeElement.textContent = '--:--';
        this.overtimeAfterElement.textContent = '0.00';
    }

    startLiveUpdate() {
        let lastCalculationHash = '';
        
        // Aktualisiere jede Sekunde für den Sekunden-Countdown
        setInterval(() => {
            if (this.arrivalTimeInput.value && this.plannedEndInput.value) {
                // Nur neu berechnen wenn sich Eingaben geändert haben
                const currentHash = `${this.arrivalTimeInput.value}-${this.plannedEndInput.value}-${this.overtimeInput.value}`;
                if (currentHash !== lastCalculationHash) {
                    this.calculate();
                    lastCalculationHash = currentHash;
                } else {
                    // Nur Zeit-Display aktualisieren (leichtgewichtiger)
                    this.updateTimeDisplay();
                }
            }
        }, 1000);
    }

    updateTimeDisplay() {
        // Nur die Countdown-Anzeige aktualisieren, keine vollständige Neuberechnung
        if (this.lastCalculationResult) {
            const now = new Date();
            
            // Update Hauptcountdown (bis tatsächlicher Feierabend basierend auf Überstunden)
            const actualRemaining = new Date(this.lastCalculationResult.actualEndTime) - now;
            if (actualRemaining > 0) {
                const actualRemainingSeconds = Math.floor(actualRemaining / 1000);
                const actualTimeString = this.formatDurationFromSeconds(actualRemainingSeconds);
                const timeValueElement = this.timeRemainingElement.querySelector('.time-value');
                if (timeValueElement) {
                    timeValueElement.textContent = actualTimeString;
                }
            }
            
            // Update geplanter Feierabend-Countdown (unabhängig von Überstunden)
            const plannedRemaining = new Date(this.lastCalculationResult.plannedEndTime) - now;
            if (plannedRemaining > 0) {
                const plannedRemainingSeconds = Math.floor(plannedRemaining / 1000);
                const plannedTimeString = this.formatDurationFromSeconds(plannedRemainingSeconds);
                const plannedTimeValueElement = this.plannedCountdownElement.querySelector('.countdown-value');
                if (plannedTimeValueElement) {
                    plannedTimeValueElement.textContent = plannedTimeString;
                } else {
                    console.warn('plannedTimeValueElement nicht gefunden');
                }
            } else {
                console.log('Geplanter Feierabend bereits erreicht');
            }
        }
    }

    openFullscreenCountdown(type) {
        if (!this.lastCalculationResult) {
            console.warn('Keine Berechnungsdaten für Vollbild-Countdown verfügbar');
            return;
        }

        this.currentFullscreenType = type;
        
        if (type === 'main') {
            this.fullscreenTitle.textContent = 'Verbleibende Arbeitszeit';
            this.fullscreenLabel.textContent = 'bis tatsächlicher Feierabend';
        } else if (type === 'planned') {
            this.fullscreenTitle.textContent = 'Geplanter Feierabend';
            this.fullscreenLabel.textContent = 'bis ursprünglich geplanter Feierabend';
        }

        this.updateFullscreenTime();
        this.fullscreenOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';

        // Starte Vollbild-Update-Intervall
        this.fullscreenInterval = setInterval(() => {
            this.updateFullscreenTime();
        }, 1000);
    }

    closeFullscreenCountdown() {
        this.fullscreenOverlay.classList.remove('active');
        document.body.style.overflow = '';
        
        // Stoppe Vollbild-Update-Intervall
        if (this.fullscreenInterval) {
            clearInterval(this.fullscreenInterval);
            this.fullscreenInterval = null;
        }
    }

    updateFullscreenTime() {
        if (!this.lastCalculationResult || !this.currentFullscreenType) return;

        const now = new Date();
        let remainingTime, timeString;

        if (this.currentFullscreenType === 'main') {
            remainingTime = new Date(this.lastCalculationResult.actualEndTime) - now;
        } else if (this.currentFullscreenType === 'planned') {
            remainingTime = new Date(this.lastCalculationResult.plannedEndTime) - now;
        }

        if (remainingTime > 0) {
            const remainingSeconds = Math.floor(remainingTime / 1000);
            timeString = this.formatDurationFromSeconds(remainingSeconds);
        } else {
            timeString = '00:00:00';
        }

        this.fullscreenTime.textContent = timeString;
    }

    openReductionPopup() {
        this.reductionOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    closeReductionPopup() {
        this.reductionOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    calculateOvertimeReductionPopup() {
        const negativeHours = parseFloat(this.negativeHoursPopup.value) || 0;
        const dailyExtraMinutes = parseInt(this.dailyExtraMinutesPopup.value) || 0;
        const fridayReduced = this.fridayReducedPopup.checked;
        const fridayReductionMinutes = fridayReduced ? (parseInt(this.fridayReductionMinutesPopup.value) || 0) : 0;

        // Validierung: Negativeingabe und Plusminuten müssen gültig sein
        if (negativeHours >= 0) {
            this.showStyledError('Bitte geben Sie die Minusstunden als negative Zahl ein (z.B. -21.49).', '❌ Ungültige Eingabe');
            return;
        }
        
        if (dailyExtraMinutes <= 0) {
            this.showStyledError('Bitte geben Sie gültige zusätzliche Minuten pro Tag ein.', '❌ Ungültige Eingabe');
            return;
        }

        // Erweiterte Plausibilitätsprüfung für Freitags-Reduktion
        if (fridayReduced) {
            if (fridayReductionMinutes <= 0) {
                this.showStyledError('Bitte geben Sie eine gültige Freitags-Reduktion ein (mindestens 1 Minute).', '⚠️ Ungültige Freitags-Reduktion');
                return;
            }
            
            // Die 4 Werktage (Mo-Do) müssen zusammen mindestens so viele Plusminuten haben wie freitags reduziert wird
            const weekdaysTotalMinutes = 4 * dailyExtraMinutes;
            
            if (weekdaysTotalMinutes < fridayReductionMinutes) {
                this.showStyledError(
                    `Mo-Do Plusminuten gesamt: 4 × ${dailyExtraMinutes} = ${weekdaysTotalMinutes} Min\n` +
                    `Freitags-Reduktion: ${fridayReductionMinutes} Min\n\n` +
                    `Die Plusminuten von Mo-Do (${weekdaysTotalMinutes} Min) müssen mindestens so hoch sein wie die Freitags-Reduktion (${fridayReductionMinutes} Min).\n\n` +
                    `💡 Lösungsvorschläge:\n` +
                    `• Erhöhen Sie die täglichen Plusminuten auf mindestens ${Math.ceil(fridayReductionMinutes / 4)} Min\n` +
                    `• Oder reduzieren Sie die Freitags-Reduktion auf maximal ${weekdaysTotalMinutes} Min`,
                    '❌ Unmögliche Konfiguration'
                );
                return;
            }
            
            if (weekdaysTotalMinutes === fridayReductionMinutes) {
                const confirmed = this.showStyledConfirm(
                    `Mo-Do Plusminuten: ${weekdaysTotalMinutes} Min\n` +
                    `Freitags-Reduktion: ${fridayReductionMinutes} Min\n\n` +
                    `Bei dieser Konfiguration werden Sie freitags genau so viele Minuten weniger arbeiten, ` +
                    `wie Sie Mo-Do zusätzlich arbeiten. Dadurch ist kein Minusstunden-Abbau möglich!\n\n` +
                    `Möchten Sie trotzdem fortfahren?`,
                    '⚠️ Grenzfall-Warnung'
                );
                if (!confirmed) {
                    return;
                }
            }
        }

        // Konvertiere Minusstunden in Minuten (negativeHours ist bereits negativ)
        const totalNegativeMinutes = Math.abs(negativeHours * 60);
        
        // Berechne effektive tägliche Plusminuten unter Berücksichtigung der Freitags-Reduktion
        let effectiveDailyMinutes;
        if (fridayReduced) {
            // Mo-Do: volle Plusminuten, Fr: Plusminuten minus Reduktion
            // Durchschnitt über die Woche: (4 * dailyExtraMinutes + (dailyExtraMinutes - fridayReductionMinutes)) / 5
            effectiveDailyMinutes = (4 * dailyExtraMinutes + (dailyExtraMinutes - fridayReductionMinutes)) / 5;
        } else {
            effectiveDailyMinutes = dailyExtraMinutes;
        }
        
        // Berechne wie viele Arbeitstage benötigt werden
        const workDaysNeeded = Math.ceil(totalNegativeMinutes / effectiveDailyMinutes);
        
        // Berechne Kalenderzeit (nur Werktage, da Wochenendarbeit nicht vorgesehen)
        const calendarDays = this.calculateCalendarDays(workDaysNeeded, false);
        
        // Berechne Fertigstellungsdatum (ohne Wochenenden)
        const completionDate = this.calculateCompletionDate(calendarDays, false);
        
        // Berechne Gesamtstunden zusätzlich (mit korrekter Freitags-Berechnung)
        let totalExtraHours;
        if (fridayReduced) {
            const fullWeeks = Math.floor(workDaysNeeded / 5);
            const remainingDays = workDaysNeeded % 5;
            
            // Vollständige Wochen: 4 Tage normale Plusminuten + 1 Tag reduzierte Plusminuten
            const fullWeeksMinutes = fullWeeks * (4 * dailyExtraMinutes + (dailyExtraMinutes - fridayReductionMinutes));
            
            // Verbleibende Tage (Mo-Do erhalten volle Plusminuten, Fr erhält reduzierte)
            let remainingMinutes = 0;
            for (let i = 0; i < remainingDays; i++) {
                if (i === 4) { // Freitag (5. Tag der Woche)
                    remainingMinutes += (dailyExtraMinutes - fridayReductionMinutes);
                } else {
                    remainingMinutes += dailyExtraMinutes;
                }
            }
            
            totalExtraHours = (fullWeeksMinutes + remainingMinutes) / 60;
        } else {
            totalExtraHours = (workDaysNeeded * dailyExtraMinutes) / 60;
        }

        // Zeige Ergebnisse an
        this.displayReductionResultsPopup({
            workDaysNeeded,
            calendarDays,
            completionDate,
            totalExtraHours,
            fridayReduced,
            fridayReductionMinutes,
            effectiveDailyMinutes,
            originalNegativeHours: negativeHours
        });
    }

    displayReductionResultsPopup(results) {
        this.workDaysNeededPopup.textContent = `${results.workDaysNeeded} Tage`;
        
        if (results.calendarDays === results.workDaysNeeded) {
            this.calendarTimePopup.textContent = `${results.calendarDays} Tage`;
        } else {
            this.calendarTimePopup.textContent = `${results.calendarDays} Tage (${Math.ceil(results.calendarDays / 7)} Wochen)`;
        }
        
        this.completionDatePopup.textContent = results.completionDate.toLocaleDateString('de-DE', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        
        // Erweiterte Anzeige mit Freitags-Information und ursprünglichen Minusstunden
        let extraHoursText = `${results.totalExtraHours.toFixed(1)} Stunden`;
        if (results.fridayReduced) {
            const avgMinutes = Math.round(results.effectiveDailyMinutes);
            extraHoursText += ` (Ø ${avgMinutes} Min/Tag mit Freitags-Reduktion von ${results.fridayReductionMinutes} Min)`;
        }
        if (results.originalNegativeHours) {
            extraHoursText += ` | Abbau von ${Math.abs(results.originalNegativeHours)} Minusstunden`;
        }
        this.totalExtraHoursPopup.textContent = extraHoursText;
        
        this.reductionResultsPopup.style.display = 'block';
    }

    showStyledError(message, title = '❌ Fehler') {
        // Verwende vorerst die normale alert-Funktion mit verbessertem Styling
        alert(`${title}\n\n${message}`);
    }

    showStyledConfirm(message, title = '⚠️ Bestätigung') {
        // Verwende vorerst die normale confirm-Funktion mit verbessertem Styling
        return confirm(`${title}\n\n${message}`);
    }

    loadWeeklySchedule() {
        const weeklySchedule = this.getStorageItem('weeklySchedule');
        let schedule = {};
        
        if (weeklySchedule) {
            try {
                schedule = JSON.parse(weeklySchedule);
                console.log('Weekly schedule geladen:', schedule);
            } catch (e) {
                console.error('Fehler beim Laden des Weekly Schedule:', e);
            }
        }
        
        this.startTimeMonday.value = schedule.mondayStart || '08:00';
        this.startTimeTuesday.value = schedule.tuesdayStart || '08:00';
        this.startTimeWednesday.value = schedule.wednesdayStart || '08:00';
        this.startTimeThursday.value = schedule.thursdayStart || '08:00';
        this.startTimeFriday.value = schedule.fridayStart || '08:00';
    }

    saveWeeklySchedule() {
        const weeklySchedule = {
            mondayStart: this.startTimeMonday.value,
            tuesdayStart: this.startTimeTuesday.value,
            wednesdayStart: this.startTimeWednesday.value,
            thursdayStart: this.startTimeThursday.value,
            fridayStart: this.startTimeFriday.value
        };
        
        this.setStorageItem('weeklySchedule', JSON.stringify(weeklySchedule));
        console.log('Weekly schedule gespeichert:', weeklySchedule);
    }

    calculateOvertimeReduction() {
        const negativeHours = parseFloat(this.negativeHours.value) || 0;
        const dailyExtraMinutes = parseInt(this.dailyExtraMinutes.value) || 0;
        const includeWeekends = this.includeWeekends.checked;

        if (negativeHours <= 0 || dailyExtraMinutes <= 0) {
            alert('Bitte geben Sie gültige Werte für Minusstunden und zusätzliche Minuten ein.');
            return;
        }

        // Konvertiere Minusstunden in Minuten
        const totalNegativeMinutes = negativeHours * 60;
        
        // Berechne wie viele Arbeitstage benötigt werden
        const workDaysNeeded = Math.ceil(totalNegativeMinutes / dailyExtraMinutes);
        
        // Berechne Kalenderzeit basierend auf Wochenend-Einstellung
        const calendarDays = this.calculateCalendarDays(workDaysNeeded, includeWeekends);
        
        // Berechne Fertigstellungsdatum
        const completionDate = this.calculateCompletionDate(calendarDays, includeWeekends);
        
        // Berechne Gesamtstunden zusätzlich
        const totalExtraHours = (workDaysNeeded * dailyExtraMinutes) / 60;

        // Zeige Ergebnisse an
        this.displayReductionResults({
            workDaysNeeded,
            calendarDays,
            completionDate,
            totalExtraHours
        });
    }

    calculateCalendarDays(workDaysNeeded, includeWeekends) {
        // Da Wochenendarbeit nicht vorgesehen ist, ignoriere includeWeekends
        // Nur Wochentage zählen (Mo-Fr)
        const weeks = Math.floor(workDaysNeeded / 5);
        const remainingDays = workDaysNeeded % 5;
        
        return weeks * 7 + remainingDays;
    }

    calculateCompletionDate(calendarDays, includeWeekends) {
        const today = new Date();
        let completionDate = new Date(today);
        let daysAdded = 0;

        while (daysAdded < calendarDays) {
            completionDate.setDate(completionDate.getDate() + 1);
            
            // Nur Wochentage zählen (Montag = 1, Freitag = 5)
            const dayOfWeek = completionDate.getDay();
            if (dayOfWeek >= 1 && dayOfWeek <= 5) { // Mo-Fr
                daysAdded++;
            }
        }

        return completionDate;
    }

    displayReductionResults(results) {
        this.workDaysNeeded.textContent = `${results.workDaysNeeded} Tage`;
        
        if (results.calendarDays === results.workDaysNeeded) {
            this.calendarTime.textContent = `${results.calendarDays} Tage`;
        } else {
            this.calendarTime.textContent = `${results.calendarDays} Tage (${Math.ceil(results.calendarDays / 7)} Wochen)`;
        }
        
        this.completionDate.textContent = results.completionDate.toLocaleDateString('de-DE', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        
        this.totalExtraHours.textContent = `${results.totalExtraHours.toFixed(1)} Stunden`;
        
        this.reductionResults.style.display = 'block';
    }

    getMaxHoursForDay(dayOfWeek) {
        // dayOfWeek: 0 = Sonntag, 1 = Montag, ..., 6 = Samstag
        // Nur Montag-Freitag sind Arbeitstage
        if (dayOfWeek === 0 || dayOfWeek === 6) {
            return 0; // Keine Arbeit am Wochenende
        }
        
        // Da Maximalarbeitszeit entfernt wurde, geben wir die Standardarbeitszeit zurück
        const workHours = parseInt(this.workHoursSelect.value) || 8;
        return workHours;
    }
}

// Notification Support
class NotificationManager {
    constructor(calculator) {
        this.calculator = calculator;
        this.hasPermission = false;
        this.checkPermission();
    }

    async checkPermission() {
        if ('Notification' in window) {
            if (Notification.permission === 'granted') {
                this.hasPermission = true;
            } else if (Notification.permission === 'default') {
                const permission = await Notification.requestPermission();
                this.hasPermission = permission === 'granted';
            }
        }
    }

    showFeierabendNotification() {
        if (this.hasPermission) {
            new Notification('Feierabend! 🎉', {
                body: 'Ihre Arbeitszeit ist vorbei. Zeit nach Hause zu gehen!',
                icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">⏰</text></svg>'
            });
        }
    }
}

// PWA Support
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}

// Initialisierung
document.addEventListener('DOMContentLoaded', () => {
    const calculator = new FeierabendCalculator();
    const notificationManager = new NotificationManager(calculator);
    
    // Check für Feierabend alle 5 Minuten
    let wasWorkTime = true;
    setInterval(() => {
        const timeRemainingText = calculator.timeRemainingElement.querySelector('.time-value').textContent;
        const isFeierabend = timeRemainingText === 'Feierabend!';
        
        if (isFeierabend && wasWorkTime) {
            notificationManager.showFeierabendNotification();
            wasWorkTime = false;
        } else if (!isFeierabend) {
            wasWorkTime = true;
        }
    }, 300000); // 5 Minuten
});

// Export für Tests
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FeierabendCalculator;
}
