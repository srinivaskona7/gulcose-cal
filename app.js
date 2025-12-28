// Glucose Tracker - Multi Profile Application
class GlucoseTracker {
    constructor() {
        this.profiles = this.loadProfiles();
        this.currentProfile = null;
        this.readings = [];
        this.currentDate = new Date();
        this.selectedDate = new Date();
        this.selectedPeriod = null;
        this.deleteTargetId = null;
        this.deleteProfileTarget = null;
        this.init();
    }

    init() {
        this.bindElements();
        this.bindEvents();
        this.renderProfileScreen();
    }

    bindElements() {
        // Profile Screen
        this.profileScreen = document.getElementById('profileScreen');
        this.profilesList = document.getElementById('profilesList');
        this.newProfileName = document.getElementById('newProfileName');
        this.createProfileBtn = document.getElementById('createProfileBtn');

        // Main App
        this.appContainer = document.getElementById('appContainer');
        this.currentProfileNameEl = document.getElementById('currentProfileName');
        this.homeBtn = document.getElementById('homeBtn');

        // Calendar
        this.calendarDays = document.getElementById('calendarDays');
        this.currentMonthEl = document.getElementById('currentMonth');
        this.prevMonthBtn = document.getElementById('prevMonth');
        this.nextMonthBtn = document.getElementById('nextMonth');

        // Form
        this.readingTime = document.getElementById('readingTime');
        this.periodBtns = document.querySelectorAll('.period-btn');
        this.glucoseInput = document.getElementById('glucoseLevel');
        this.notesInput = document.getElementById('notes');
        this.submitBtn = document.getElementById('submitReading');
        this.glucoseIndicator = document.getElementById('glucoseIndicator');

        // Data Display
        this.readingsBody = document.getElementById('readingsBody');
        this.emptyState = document.getElementById('emptyState');
        this.filterPeriod = document.getElementById('filterPeriod');

        // Stats
        this.morningAvg = document.getElementById('morningAvg');
        this.afternoonAvg = document.getElementById('afternoonAvg');
        this.eveningAvg = document.getElementById('eveningAvg');
        this.totalReadings = document.getElementById('totalReadings');

        // Actions
        this.themeToggle = document.getElementById('themeToggle');
        this.exportBtn = document.getElementById('exportBtn');

        // Modals
        this.deleteModal = document.getElementById('deleteModal');
        this.cancelDelete = document.getElementById('cancelDelete');
        this.confirmDelete = document.getElementById('confirmDelete');
        this.deleteProfileModal = document.getElementById('deleteProfileModal');
        this.cancelProfileDelete = document.getElementById('cancelProfileDelete');
        this.confirmProfileDelete = document.getElementById('confirmProfileDelete');

        // Toast
        this.toast = document.getElementById('toast');
    }

    bindEvents() {
        // Profile events
        this.createProfileBtn.addEventListener('click', () => this.createProfile());
        this.newProfileName.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.createProfile();
        });
        this.homeBtn.addEventListener('click', () => this.showProfileScreen());

        // Delete profile events
        this.cancelProfileDelete.addEventListener('click', () => this.hideDeleteProfileModal());
        this.confirmProfileDelete.addEventListener('click', () => this.confirmDeleteProfile());

        // Calendar events
        this.prevMonthBtn.addEventListener('click', () => this.changeMonth(-1));
        this.nextMonthBtn.addEventListener('click', () => this.changeMonth(1));

        // Form events
        this.periodBtns.forEach(btn => {
            btn.addEventListener('click', () => this.selectPeriod(btn));
        });
        this.glucoseInput.addEventListener('input', () => this.updateGlucoseIndicator());
        this.submitBtn.addEventListener('click', () => this.saveReading());
        this.filterPeriod.addEventListener('change', () => this.renderReadings());

        // Action events
        this.themeToggle.addEventListener('click', () => this.toggleTheme());
        this.exportBtn.addEventListener('click', () => this.exportData());

        // Reading delete events
        this.cancelDelete.addEventListener('click', () => this.hideDeleteModal());
        this.confirmDelete.addEventListener('click', () => this.confirmDeleteReading());
    }

    // Profile Management
    renderProfileScreen() {
        this.profileScreen.style.display = 'flex';
        this.appContainer.style.display = 'none';

        if (this.profiles.length === 0) {
            this.profilesList.innerHTML = `
                <div class="no-profiles">
                    <div class="no-profiles-icon">👤</div>
                    <p>No profiles yet. Create one to get started!</p>
                </div>
            `;
            return;
        }

        this.profilesList.innerHTML = this.profiles.map(profile => {
            const readingsCount = this.getProfileReadingsCount(profile.id);
            const initials = this.getInitials(profile.name);
            return `
                <div class="profile-card" data-profile-id="${profile.id}">
                    <div class="profile-card-info" onclick="app.selectProfile('${profile.id}')">
                        <div class="profile-avatar">${initials}</div>
                        <div class="profile-details">
                            <div class="profile-name">${profile.name}</div>
                            <div class="profile-stats">${readingsCount} readings</div>
                        </div>
                    </div>
                    <div class="profile-actions">
                        <button class="profile-delete-btn" onclick="event.stopPropagation(); app.showDeleteProfileModal('${profile.id}')" title="Delete Profile">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3,6 5,6 21,6"/>
                                <path d="M19,6v14a2,2,0,0,1-2,2H7a2,2,0,0,1-2-2V6M8,6V4a2,2,0,0,1,2-2h4a2,2,0,0,1,2,2V6"/>
                            </svg>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    createProfile() {
        const name = this.newProfileName.value.trim();
        if (!name) {
            this.showToast('Please enter a profile name', 'error');
            return;
        }

        const profile = {
            id: Date.now().toString(),
            name: name,
            createdAt: new Date().toISOString()
        };

        this.profiles.push(profile);
        this.saveProfiles();
        this.newProfileName.value = '';
        this.showToast(`Profile "${name}" created! ✨`, 'success');
        this.selectProfile(profile.id);
    }

    selectProfile(profileId) {
        const profile = this.profiles.find(p => p.id === profileId);
        if (!profile) return;

        this.currentProfile = profile;
        this.readings = this.loadProfileReadings(profileId);
        this.showMainApp();
    }

    showMainApp() {
        this.profileScreen.style.display = 'none';
        this.appContainer.style.display = 'block';
        this.currentProfileNameEl.textContent = this.currentProfile.name;

        this.renderCalendar();
        this.renderReadings();
        this.updateStats();
        // Do NOT auto-set time - user will choose it manually
        this.readingTime.value = '';
    }

    showProfileScreen() {
        this.currentProfile = null;
        this.readings = [];
        this.renderProfileScreen();
    }

    showDeleteProfileModal(profileId) {
        this.deleteProfileTarget = profileId;
        this.deleteProfileModal.classList.add('visible');
    }

    hideDeleteProfileModal() {
        this.deleteProfileModal.classList.remove('visible');
        this.deleteProfileTarget = null;
    }

    confirmDeleteProfile() {
        if (this.deleteProfileTarget) {
            const profile = this.profiles.find(p => p.id === this.deleteProfileTarget);
            this.profiles = this.profiles.filter(p => p.id !== this.deleteProfileTarget);
            this.saveProfiles();
            localStorage.removeItem(`glucoseReadings_${this.deleteProfileTarget}`);
            this.showToast(`Profile "${profile?.name}" deleted`, 'success');
            this.renderProfileScreen();
        }
        this.hideDeleteProfileModal();
    }

    getInitials(name) {
        return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }

    getProfileReadingsCount(profileId) {
        const data = localStorage.getItem(`glucoseReadings_${profileId}`);
        if (!data) return 0;
        try {
            return JSON.parse(data).length;
        } catch {
            return 0;
        }
    }

    selectPeriod(btn) {
        this.periodBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.selectedPeriod = btn.dataset.period;
    }

    renderCalendar() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();

        const months = ['January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'];
        this.currentMonthEl.textContent = `${months[month]} ${year}`;

        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const today = new Date();

        let html = '';

        for (let i = 0; i < firstDay; i++) {
            html += '<div class="calendar-day empty"></div>';
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = this.formatDate(new Date(year, month, day));
            const hasData = this.readings.some(r => r.date === dateStr);
            const isToday = today.getDate() === day &&
                today.getMonth() === month &&
                today.getFullYear() === year;
            const isSelected = this.selectedDate.getDate() === day &&
                this.selectedDate.getMonth() === month &&
                this.selectedDate.getFullYear() === year;

            let classes = 'calendar-day';
            if (isToday) classes += ' today';
            if (isSelected) classes += ' selected';
            if (hasData) classes += ' has-data';

            html += `<div class="${classes}" data-day="${day}">${day}</div>`;
        }

        this.calendarDays.innerHTML = html;

        this.calendarDays.querySelectorAll('.calendar-day:not(.empty)').forEach(day => {
            day.addEventListener('click', () => {
                const dayNum = parseInt(day.dataset.day);
                this.selectedDate = new Date(year, month, dayNum);
                this.renderCalendar();
            });
        });
    }

    changeMonth(delta) {
        this.currentDate.setMonth(this.currentDate.getMonth() + delta);
        this.renderCalendar();
    }

    updateGlucoseIndicator() {
        const value = parseInt(this.glucoseInput.value) || 0;
        const indicator = this.glucoseIndicator.querySelector('.range-label');

        if (value > 0) {
            if (value < 70) {
                indicator.textContent = '⚠️ Low: Below 70 mg/dL';
                indicator.style.color = 'var(--warning)';
            } else if (value > 140) {
                indicator.textContent = '⚠️ High: Above 140 mg/dL';
                indicator.style.color = 'var(--danger)';
            } else {
                indicator.textContent = '✅ Normal Range: 70-140 mg/dL';
                indicator.style.color = 'var(--success)';
            }
        } else {
            indicator.textContent = 'Normal Range: 70-140 mg/dL';
            indicator.style.color = 'var(--text-tertiary)';
        }
    }

    saveReading() {
        const glucose = parseInt(this.glucoseInput.value);
        const time = this.readingTime.value;
        const notes = this.notesInput.value.trim();

        if (!glucose || glucose <= 0) {
            this.showToast('Please enter a valid glucose level', 'error');
            return;
        }

        if (!this.selectedPeriod) {
            this.showToast('Please select a time period', 'error');
            return;
        }

        if (!time) {
            this.showToast('Please select the time of reading', 'error');
            return;
        }

        const reading = {
            id: Date.now(),
            date: this.formatDate(this.selectedDate),
            time: time,
            period: this.selectedPeriod,
            glucose: glucose,
            notes: notes,
            createdAt: new Date().toISOString()
        };

        this.readings.unshift(reading);
        this.saveProfileReadings();
        this.renderReadings();
        this.updateStats();
        this.renderCalendar();
        this.resetForm();
        this.showToast('Reading saved successfully! ✨', 'success');
    }

    resetForm() {
        this.glucoseInput.value = '';
        this.notesInput.value = '';
        this.readingTime.value = '';
        this.updateGlucoseIndicator();
    }

    renderReadings() {
        const filter = this.filterPeriod.value;
        let filteredReadings = this.readings;

        if (filter !== 'all') {
            filteredReadings = this.readings.filter(r => r.period === filter);
        }

        if (filteredReadings.length === 0) {
            this.readingsBody.innerHTML = '';
            this.emptyState.classList.add('visible');
            document.querySelector('.table-wrapper').style.display = 'none';
            return;
        }

        this.emptyState.classList.remove('visible');
        document.querySelector('.table-wrapper').style.display = 'block';

        this.readingsBody.innerHTML = filteredReadings.slice(0, 20).map(reading => {
            const status = this.getGlucoseStatus(reading.glucose);
            const periodIcon = this.getPeriodIcon(reading.period);

            return `
                <tr>
                    <td>${this.formatDisplayDate(reading.date)}</td>
                    <td>${this.formatTime(reading.time)}</td>
                    <td>${periodIcon} ${this.capitalize(reading.period)}</td>
                    <td><strong>${reading.glucose}</strong> mg/dL</td>
                    <td><span class="status-badge ${status.class}">${status.label}</span></td>
                    <td>
                        <button class="action-btn" onclick="app.showDeleteModal(${reading.id})" title="Delete">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3,6 5,6 21,6"/>
                                <path d="M19,6v14a2,2,0,0,1-2,2H7a2,2,0,0,1-2-2V6M8,6V4a2,2,0,0,1,2-2h4a2,2,0,0,1,2,2V6"/>
                            </svg>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    getGlucoseStatus(value) {
        if (value < 70) return { class: 'low', label: 'Low' };
        if (value > 140) return { class: 'high', label: 'High' };
        return { class: 'normal', label: 'Normal' };
    }

    getPeriodIcon(period) {
        const icons = { morning: '🌅', afternoon: '☀️', evening: '🌙' };
        return icons[period] || '';
    }

    updateStats() {
        const morningReadings = this.readings.filter(r => r.period === 'morning');
        const afternoonReadings = this.readings.filter(r => r.period === 'afternoon');
        const eveningReadings = this.readings.filter(r => r.period === 'evening');

        this.morningAvg.textContent = this.calculateAverage(morningReadings);
        this.afternoonAvg.textContent = this.calculateAverage(afternoonReadings);
        this.eveningAvg.textContent = this.calculateAverage(eveningReadings);
        this.totalReadings.textContent = this.readings.length;
    }

    calculateAverage(readings) {
        if (readings.length === 0) return '--';
        const sum = readings.reduce((acc, r) => acc + r.glucose, 0);
        return Math.round(sum / readings.length);
    }

    showDeleteModal(id) {
        this.deleteTargetId = id;
        this.deleteModal.classList.add('visible');
    }

    hideDeleteModal() {
        this.deleteModal.classList.remove('visible');
        this.deleteTargetId = null;
    }

    confirmDeleteReading() {
        if (this.deleteTargetId) {
            this.readings = this.readings.filter(r => r.id !== this.deleteTargetId);
            this.saveProfileReadings();
            this.renderReadings();
            this.updateStats();
            this.renderCalendar();
            this.showToast('Reading deleted', 'success');
        }
        this.hideDeleteModal();
    }

    toggleTheme() {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
    }

    exportData() {
        if (this.readings.length === 0) {
            this.showToast('No data to export', 'error');
            return;
        }

        const profileName = this.currentProfile ? this.currentProfile.name.replace(/\s+/g, '_') : 'glucose';
        let csv = 'Date,Time,Period,Glucose (mg/dL),Status,Notes\n';
        this.readings.forEach(r => {
            const status = this.getGlucoseStatus(r.glucose).label;
            csv += `${r.date},${r.time},${r.period},${r.glucose},${status},"${r.notes || ''}"\n`;
        });

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${profileName}_glucose_${this.formatDate(new Date())}.csv`;
        a.click();
        URL.revokeObjectURL(url);

        this.showToast('Data exported successfully! 📥', 'success');
    }

    showToast(message, type = 'success') {
        const icon = type === 'success' ? '✅' : '❌';
        this.toast.querySelector('.toast-icon').textContent = icon;
        this.toast.querySelector('.toast-message').textContent = message;
        this.toast.className = `toast ${type} visible`;

        setTimeout(() => {
            this.toast.classList.remove('visible');
        }, 3000);
    }

    // Utility functions
    formatDate(date) {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }

    formatDisplayDate(dateStr) {
        const [y, m, d] = dateStr.split('-');
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return `${months[parseInt(m) - 1]} ${parseInt(d)}, ${y}`;
    }

    formatTime(time) {
        const [h, m] = time.split(':');
        const hour = parseInt(h);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 || 12;
        return `${displayHour}:${m} ${ampm}`;
    }

    getMonthName(index) {
        const months = ['January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'];
        return months[index];
    }

    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    // Storage functions - Profiles
    loadProfiles() {
        try {
            const data = localStorage.getItem('glucoseTrackerProfiles');
            return data ? JSON.parse(data) : [];
        } catch (e) {
            return [];
        }
    }

    saveProfiles() {
        localStorage.setItem('glucoseTrackerProfiles', JSON.stringify(this.profiles));
    }

    // Storage functions - Readings per Profile
    loadProfileReadings(profileId) {
        try {
            const data = localStorage.getItem(`glucoseReadings_${profileId}`);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            return [];
        }
    }

    saveProfileReadings() {
        if (this.currentProfile) {
            localStorage.setItem(`glucoseReadings_${this.currentProfile.id}`, JSON.stringify(this.readings));
        }
    }
}

// Initialize the app
const app = new GlucoseTracker();

// Load saved theme
const savedTheme = localStorage.getItem('theme') || 'dark';
document.documentElement.setAttribute('data-theme', savedTheme);
