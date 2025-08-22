// Modern Healthcare AI - Enhanced JavaScript with Multi-step Form
class HealthPredictor {
    constructor() {
        this.models = {
            heartDisease: null,
            diabetes: null,
            cancer: null
        };
        this.trainingData = null;
        this.currentStep = 1;
        this.totalSteps = 3;
        this.riskPieChart = null;
        this.vitalsLineChart = null;
        this.historyChart = null;
        this.history = [];
        this.user = null;
        this.db = null;
        this.lang = 'en';
        this.quotes = [
            'Take care of your body. It’s the only place you have to live.',
            'Every small step towards health is a big step towards happiness.',
            'Health is not about being better than someone else, it’s about being better than you used to be.'
        ];
        this.init();
    }

    async init() {
        this.initializeEventListeners();
        this.loadTrainingData();
        this.initializeFormSteps();
        await this.buildTFModels?.();
        this.initCharts?.();
        this.restoreLocalState?.();
        this.applyI18n?.(this.lang);
    }

    initializeEventListeners() {
        // Form submission
        document.getElementById('predictionForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handlePrediction();
        });

        // Form navigation
        document.getElementById('nextStep').addEventListener('click', () => {
            this.nextStep();
        });

        document.getElementById('prevStep').addEventListener('click', () => {
            this.previousStep();
        });

        // Reset form
        document.getElementById('resetForm').addEventListener('click', () => {
            this.resetForm();
        });

        // Export PDF
        document.getElementById('exportPDF').addEventListener('click', () => {
            this.exportPDF();
        });

        // Export Prescription
        const exportRx = document.getElementById('exportPrescription');
        if (exportRx) {
            exportRx.addEventListener('click', () => this.exportPrescription?.());
        }

        // Smooth scrolling for navigation
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });

        // Add input focus effects
        this.addInputEffects();
        
        // Add form validation feedback
        this.addFormValidation();

        // Symptom checker
        const sendSymptom = document.getElementById('sendSymptom');
        const symptomInput = document.getElementById('symptomInput');
        if (sendSymptom && symptomInput) {
            sendSymptom.addEventListener('click', () => this.handleSymptomMessage?.());
            symptomInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.handleSymptomMessage?.();
                }
            });
        }

        // Voice input for symptoms
        const micSymptom = document.getElementById('micSymptom');
        if (micSymptom) {
            micSymptom.addEventListener('click', () => this.captureSymptomVoice?.());
        }

        // Wearables import (mock)
        const importWearables = document.getElementById('importWearables');
        if (importWearables) {
            importWearables.addEventListener('click', () => this.importWearableData?.());
        }

        // Web Bluetooth Heart Rate
        const connectHr = document.getElementById('connectHeartRate');
        if (connectHr) {
            connectHr.addEventListener('click', () => this.connectHeartRateSensor?.());
        }

        // Language switcher
        document.querySelectorAll('.lang-option').forEach(el => {
            el.addEventListener('click', () => {
                const lng = el.getAttribute('data-lang');
                this.lang = lng || 'en';
                const cur = document.getElementById('currentLang');
                if (cur) cur.textContent = this.lang.toUpperCase();
                this.applyI18n?.(this.lang);
            });
        });

        // Speak recommendations
        const speakBtn = document.getElementById('speakRecommendations');
        if (speakBtn) {
            speakBtn.addEventListener('click', () => this.readOutRecommendations?.());
        }

        // Tracker buttons
        const addWater = document.getElementById('addWater');
        const addFood = document.getElementById('addFood');
        const addExercise = document.getElementById('addExercise');
        if (addWater) addWater.addEventListener('click', () => this.addWaterIntake?.());
        if (addFood) addFood.addEventListener('click', () => this.addFoodLog?.());
        if (addExercise) addExercise.addEventListener('click', () => this.addExerciseMinutes?.());

        // Real-time prediction on input change (debounced)
        const debouncedPredict = this.debounce?.(() => {
            try {
                const data = this.getFormData();
                if (this.validateForm(data)) {
                    this.handlePrediction();
                }
            } catch {}
        }, 500);
        document.querySelectorAll('#predictionForm input, #predictionForm select').forEach(inp => {
            inp.addEventListener('input', debouncedPredict);
            inp.addEventListener('change', debouncedPredict);
        });

        // Initialize sections display
        const sections = ['home','check','tracker','reports','doctor','settings'];
        sections.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                if (id === 'home') {
                    el.style.display = 'block';
                } else {
                    el.style.display = 'none';
                }
            }
        });

        // App tabs
        document.querySelectorAll('#appTabs .nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const sec = link.getAttribute('data-section');
                
                // Update active tab
                document.querySelectorAll('#appTabs .nav-link').forEach(l => l.classList.remove('active'));
                link.classList.add('active');
                
                // Hide all sections first
                sections.forEach(id => {
                    const el = document.getElementById(id);
                    if (el) el.style.display = 'none';
                });
                
                // Show only the selected section
                const targetSection = document.getElementById(sec);
                if (targetSection) {
                    targetSection.style.display = 'block';
                    targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
                
                // Special handling for home section
                if (sec === 'home') {
                    const homeSection = document.getElementById('home');
                    if (homeSection) homeSection.style.display = 'block';
                }
            });
        });

        // Dark mode
        const applyTheme = (dark) => {
            const root = document.documentElement;
            if (dark) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
            try { localStorage.setItem('theme_dark', dark ? '1' : '0'); } catch {}
        };
        const initDark = (localStorage.getItem('theme_dark') === '1');
        applyTheme(initDark);
        const d1 = document.getElementById('darkModeToggle');
        const d2 = document.getElementById('darkModeToggle2');
        if (d1) d1.checked = initDark;
        if (d2) d2.checked = initDark;
        const sync = (checked) => { if (d1) d1.checked = checked; if (d2) d2.checked = checked; applyTheme(checked); };
        if (d1) d1.addEventListener('change', () => sync(d1.checked));
        if (d2) d2.addEventListener('change', () => sync(d2.checked));

        // Doctor connect (Jitsi)
        const docBtn = document.getElementById('openDoctor');
        const jitsiFrame = document.getElementById('jitsiFrame');
        if (docBtn && jitsiFrame) {
            docBtn.addEventListener('click', () => {
                const room = 'HealthAI-' + Math.random().toString(36).slice(2, 10);
                jitsiFrame.src = `https://meet.jit.si/${room}`;
            });
        }
    }

    initializeFormSteps() {
        this.updateStepDisplay();
        this.updateNavigationButtons();
    }

    nextStep() {
        if (this.currentStep < this.totalSteps) {
            if (this.validateCurrentStep()) {
                this.currentStep++;
                this.updateStepDisplay();
                this.updateNavigationButtons();
                this.animateStepTransition('next');
            }
        }
    }

    previousStep() {
        if (this.currentStep > 1) {
            this.currentStep--;
            this.updateStepDisplay();
            this.updateNavigationButtons();
            this.animateStepTransition('prev');
        }
    }

    updateStepDisplay() {
        // Hide all steps
        document.querySelectorAll('.form-step').forEach(step => {
            step.classList.remove('active');
        });

        // Show current step
        const currentStepElement = document.querySelector(`[data-step="${this.currentStep}"]`);
        if (currentStepElement) {
            currentStepElement.classList.add('active');
        }
    }

    updateNavigationButtons() {
        const prevBtn = document.getElementById('prevStep');
        const nextBtn = document.getElementById('nextStep');
        const submitBtn = document.getElementById('submitForm');

        // Show/hide previous button
        prevBtn.style.display = this.currentStep > 1 ? 'inline-flex' : 'none';

        // Show/hide next button
        nextBtn.style.display = this.currentStep < this.totalSteps ? 'inline-flex' : 'none';

        // Show/hide submit button
        submitBtn.style.display = this.currentStep === this.totalSteps ? 'inline-flex' : 'none';
    }

    validateCurrentStep() {
        const currentStepElement = document.querySelector(`[data-step="${this.currentStep}"]`);
        const inputs = currentStepElement.querySelectorAll('input, select');
        let isValid = true;

        inputs.forEach(input => {
            if (input.hasAttribute('required') && !input.value.trim()) {
                this.showInputError(input, 'This field is required');
                isValid = false;
            } else if (input.value.trim()) {
                this.clearInputError(input);
                
                // Additional validation
                if (input.type === 'number') {
                    const value = parseFloat(input.value);
                    const min = parseFloat(input.getAttribute('min'));
                    const max = parseFloat(input.getAttribute('max'));
                    
                    if (min !== null && value < min) {
                        this.showInputError(input, `Value must be at least ${min}`);
                        isValid = false;
                    } else if (max !== null && value > max) {
                        this.showInputError(input, `Value must be at most ${max}`);
                        isValid = false;
                    }
                }
            }
        });

        return isValid;
    }

    showInputError(input, message) {
        input.classList.add('is-invalid');
        
        // Remove existing error message
        const existingError = input.parentNode.querySelector('.invalid-feedback');
        if (existingError) {
            existingError.remove();
        }
        
        // Add new error message
        const errorDiv = document.createElement('div');
        errorDiv.className = 'invalid-feedback';
        errorDiv.textContent = message;
        input.parentNode.appendChild(errorDiv);
        
        // Shake animation
        input.style.animation = 'shake 0.5s ease-in-out';
        setTimeout(() => {
            input.style.animation = '';
        }, 500);
    }

    clearInputError(input) {
        input.classList.remove('is-invalid');
        const errorDiv = input.parentNode.querySelector('.invalid-feedback');
        if (errorDiv) {
            errorDiv.remove();
        }
    }

    animateStepTransition(direction) {
        const currentStepElement = document.querySelector(`[data-step="${this.currentStep}"]`);
        
        if (direction === 'next') {
            currentStepElement.style.animation = 'slideInRight 0.5s ease-out';
        } else {
            currentStepElement.style.animation = 'slideInLeft 0.5s ease-out';
        }
        
        setTimeout(() => {
            currentStepElement.style.animation = '';
        }, 500);
    }

    addInputEffects() {
        // Add focus effects to all form inputs
        document.querySelectorAll('.form-control, .form-select').forEach(input => {
            input.addEventListener('focus', () => {
                input.parentNode.style.transform = 'scale(1.02)';
                input.parentNode.style.transition = 'transform 0.2s ease';
            });

            input.addEventListener('blur', () => {
                input.parentNode.style.transform = 'scale(1)';
            });

            // Add typing effect
            input.addEventListener('input', () => {
                if (input.value.trim()) {
                    input.classList.add('has-content');
                } else {
                    input.classList.remove('has-content');
                }
            });
        });
    }

    addFormValidation() {
        // Real-time validation
        document.querySelectorAll('.form-control, .form-select').forEach(input => {
            input.addEventListener('blur', () => {
                if (input.hasAttribute('required') && !input.value.trim()) {
                    this.showInputError(input, 'This field is required');
                } else if (input.value.trim()) {
                    this.clearInputError(input);
                }
            });
        });
    }

    // Load and prepare training data
    loadTrainingData() {
        // Simulated training data based on heart disease dataset
        this.trainingData = {
            heartDisease: [
                // Age, Gender, ChestPain, RestingBP, Cholesterol, FastingBS, RestingECG, MaxHR, ExerciseAngina, OldPeak, STSlope, BMI, Target
                [63, 1, 3, 145, 233, 1, 0, 150, 0, 2.3, 0, 25.0, 1],
                [37, 1, 2, 130, 250, 0, 1, 187, 0, 3.5, 0, 23.0, 0],
                [41, 0, 1, 130, 204, 0, 0, 172, 0, 1.4, 2, 28.0, 0],
                [56, 1, 1, 120, 236, 0, 1, 178, 0, 0.8, 2, 26.0, 0],
                [57, 0, 0, 120, 354, 0, 1, 163, 1, 0.6, 2, 29.0, 1],
                [57, 1, 0, 140, 192, 0, 1, 148, 0, 0.4, 1, 27.0, 0],
                [56, 0, 1, 140, 294, 0, 0, 153, 0, 1.3, 1, 24.0, 0],
                [44, 1, 1, 120, 263, 0, 1, 173, 0, 0.0, 2, 25.0, 0],
                [52, 1, 2, 172, 199, 1, 1, 162, 0, 0.5, 2, 30.0, 1],
                [57, 1, 2, 150, 168, 0, 1, 174, 0, 1.6, 2, 26.0, 0]
            ],
            diabetes: [
                // Age, Gender, BMI, BloodPressure, Glucose, Insulin, SkinThickness, DiabetesPedigree, Target
                [50, 1, 35.3, 92, 168, 25, 31, 0.155, 1],
                [31, 0, 26.6, 85, 92, 23, 27, 0.271, 0],
                [32, 1, 23.3, 89, 93, 30, 35, 0.315, 0],
                [21, 0, 22.6, 85, 85, 26, 31, 0.351, 0],
                [33, 1, 24.6, 92, 88, 23, 35, 0.267, 0],
                [67, 1, 28.3, 85, 91, 29, 31, 0.245, 0],
                [49, 0, 27.1, 80, 85, 25, 31, 0.361, 0],
                [42, 1, 30.1, 88, 99, 35, 38, 0.215, 1],
                [22, 0, 25.6, 85, 85, 26, 31, 0.271, 0],
                [47, 1, 29.9, 90, 95, 32, 36, 0.241, 1]
            ]
        };
    }

    // Train machine learning models (legacy fallback)
    trainModels() {
        // Keep legacy lightweight models for fallback if TFJS not available
        this.models.heartDisease = this.trainLogisticRegression(
            this.trainingData.heartDisease.map(row => row.slice(0, -1)),
            this.trainingData.heartDisease.map(row => row[row.length - 1])
        );
        this.models.diabetes = this.trainRandomForest(
            this.trainingData.diabetes.map(row => row.slice(0, -1)),
            this.trainingData.diabetes.map(row => row[row.length - 1])
        );
    }

    // Logistic Regression implementation
    trainLogisticRegression(X, y) {
        // Simple logistic regression implementation
        const learningRate = 0.01;
        const epochs = 1000;
        const weights = new Array(X[0].length).fill(0);
        const bias = 0;

        for (let epoch = 0; epoch < epochs; epoch++) {
            for (let i = 0; i < X.length; i++) {
                const prediction = this.sigmoid(this.dotProduct(X[i], weights) + bias);
                const error = y[i] - prediction;
                
                for (let j = 0; j < weights.length; j++) {
                    weights[j] += learningRate * error * X[i][j];
                }
            }
        }

        return { weights, bias };
    }

    // Random Forest implementation (simplified)
    trainRandomForest(X, y) {
        // Simple decision tree implementation
        return this.trainDecisionTree(X, y);
    }

    // Decision Tree implementation
    trainDecisionTree(X, y) {
        // Simple decision tree with gini impurity
        const features = X[0].length;
        const bestFeature = Math.floor(Math.random() * features);
        const bestThreshold = X.reduce((sum, row) => sum + row[bestFeature], 0) / X.length;
        
        return { feature: bestFeature, threshold: bestThreshold };
    }

    // Helper functions
    sigmoid(x) {
        return 1 / (1 + Math.exp(-x));
    }

    dotProduct(a, b) {
        return a.reduce((sum, val, i) => sum + val * b[i], 0);
    }

    calculateGini(y) {
        const counts = {};
        y.forEach(label => {
            counts[label] = (counts[label] || 0) + 1;
        });
        
        let gini = 1;
        Object.values(counts).forEach(count => {
            const prob = count / y.length;
            gini -= prob * prob;
        });
        
        return gini;
    }

    // Make predictions
    predict(model, features) {
        if (model.weights) {
            // Logistic Regression
            const prediction = this.sigmoid(this.dotProduct(features, model.weights) + model.bias);
            return prediction > 0.5 ? 1 : 0;
        } else if (model.feature !== undefined) {
            // Decision Tree
            return features[model.feature] > model.threshold ? 1 : 0;
        }
        return 0;
    }

    predictHeartDisease(features) {
        return this.predict(this.models.heartDisease, features);
    }

    predictDiabetes(features) {
        return this.predict(this.models.diabetes, features);
    }

    // Handle form submission and prediction
    async handlePrediction() {
        try {
            this.showLoading();
            
            // Simulate API call delay
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            const formData = this.getFormData();
            if (this.validateForm(formData)) {
                // Prefer TFJS if present
                const hasTF = !!(window && window.tf && window.tf.sequential);
                if (hasTF && this.buildTFModels) {
                    const { heartPct, diabPct } = await this.predictWithTF?.(formData) || { heartPct: 50, diabPct: 50 };
                    const results = {
                        heartDisease: heartPct / 100,
                        diabetes: diabPct / 100,
                        overallRisk: Math.max(heartPct, diabPct) / 100
                    };
                    this.displayResults(results, formData);
                    this.saveHistory?.({ heartPct, diabPct, features: formData });
                } else {
                    const heartRisk = this.predictHeartDisease(formData);
                    const diabetesRisk = this.predictDiabetes(formData);
                    const results = {
                        heartDisease: heartRisk,
                        diabetes: diabetesRisk,
                        overallRisk: Math.max(heartRisk, diabetesRisk)
                    };
                    this.displayResults(results, formData);
                    this.saveHistory?.({ heartPct: Math.round(heartRisk * 100), diabPct: Math.round(diabetesRisk * 100), features: formData });
                }
            }
        } catch (error) {
            console.error('Prediction error:', error);
            this.showError('Something went wrong. Please try again.');
        } finally {
            this.hideLoading();
        }
    }

    async buildTFModels() {
        if (!(window && window.tf && !this.tfBuilt)) {
            return;
        }
        this.tfBuilt = true;
        const tf = window.tf;
        // Prepare heart
        const heartX = this.trainingData.heartDisease.map(r => r.slice(0, -1));
        const heartY = this.trainingData.heartDisease.map(r => r[r.length - 1]);
        const minsH = new Array(heartX[0].length).fill(0).map((_, j) => Math.min(...heartX.map(r => r[j])));
        const maxsH = new Array(heartX[0].length).fill(0).map((_, j) => Math.max(...heartX.map(r => r[j])));
        const normH = (arr) => arr.map((v, i) => (v - minsH[i]) / (maxsH[i] - minsH[i] + 1e-6));
        const xH = tf.tensor2d(heartX.map(normH));
        const yH = tf.tensor2d(heartY.map(v => [v]));
        const heart = tf.sequential();
        heart.add(tf.layers.dense({ inputShape: [heartX[0].length], units: 8, activation: 'relu' }));
        heart.add(tf.layers.dense({ units: 1, activation: 'sigmoid' }));
        heart.compile({ optimizer: tf.train.adam(0.05), loss: 'binaryCrossentropy' });
        await heart.fit(xH, yH, { epochs: 40, batchSize: 4, verbose: 0 });
        this.tfHeart = { model: heart, mins: minsH, maxs: maxsH };

        // Prepare diabetes
        const diabX = this.trainingData.diabetes.map(r => r.slice(0, -1));
        const diabY = this.trainingData.diabetes.map(r => r[r.length - 1]);
        const minsD = new Array(diabX[0].length).fill(0).map((_, j) => Math.min(...diabX.map(r => r[j])));
        const maxsD = new Array(diabX[0].length).fill(0).map((_, j) => Math.max(...diabX.map(r => r[j])));
        const normD = (arr) => arr.map((v, i) => (v - minsD[i]) / (maxsD[i] - minsD[i] + 1e-6));
        const xD = tf.tensor2d(diabX.map(normD));
        const yD = tf.tensor2d(diabY.map(v => [v]));
        const diab = tf.sequential();
        diab.add(tf.layers.dense({ inputShape: [diabX[0].length], units: 8, activation: 'relu' }));
        diab.add(tf.layers.dense({ units: 1, activation: 'sigmoid' }));
        diab.compile({ optimizer: tf.train.adam(0.05), loss: 'binaryCrossentropy' });
        await diab.fit(xD, yD, { epochs: 40, batchSize: 4, verbose: 0 });
        this.tfDiab = { model: diab, mins: minsD, maxs: maxsD };
    }

    async predictWithTF(features) {
        if (!(this.tfHeart && this.tfDiab && window.tf)) return { heartPct: 50, diabPct: 50 };
        const tf = window.tf;
        const norm = (arr, mins, maxs) => arr.map((v, i) => (v - mins[i]) / (maxs[i] - mins[i] + 1e-6));
        // Heart uses 12 features as-is
        const h = norm(features, this.tfHeart.mins, this.tfHeart.maxs);
        const hp = await this.tfHeart.model.predict(tf.tensor2d([h])).data();
        // Diabetes feature mapping
        const glucoseApprox = features[5] === 1 ? 140 : 95;
        const diabFeats = [features[0], features[1], features[11], features[3], glucoseApprox, 25, 30, 0.3];
        const d = norm(diabFeats, this.tfDiab.mins, this.tfDiab.maxs);
        const dp = await this.tfDiab.model.predict(tf.tensor2d([d])).data();
        return { heartPct: Math.round(hp[0] * 100), diabPct: Math.round(dp[0] * 100) };
    }

    // Get form data
    getFormData() {
        return [
            parseInt(document.getElementById('age').value),
            parseInt(document.getElementById('gender').value),
            parseInt(document.getElementById('chestPain').value),
            parseInt(document.getElementById('restingBP').value),
            parseInt(document.getElementById('cholesterol').value),
            parseInt(document.getElementById('fastingBS').value),
            parseInt(document.getElementById('restingECG').value),
            parseInt(document.getElementById('maxHR').value),
            parseInt(document.getElementById('exerciseAngina').value),
            parseFloat(document.getElementById('oldPeak').value),
            parseInt(document.getElementById('stSlope').value),
            parseFloat(document.getElementById('bmi').value)
        ];
    }

    // Validate form data
    validateForm(data) {
        return data.every(value => !isNaN(value) && value !== null);
    }

    // Display prediction results
    displayResults(results, formData) {
        const resultsContainer = document.getElementById('resultsContainer');
        const predictionResults = document.getElementById('predictionResults');
        
        // Hide empty state and show results
        resultsContainer.style.display = 'none';
        predictionResults.style.display = 'block';
        
        // Calculate risk levels and confidence
        const heartRiskPercent = results.heartDisease * 100;
        const diabetesRiskPercent = results.diabetes * 100;
        const overallRisk = Math.max(heartRiskPercent, diabetesRiskPercent);
        
        // Determine risk level
        let riskLevel, riskClass;
        if (overallRisk >= 70) {
            riskLevel = 'High Risk';
            riskClass = 'high-risk';
        } else if (overallRisk >= 40) {
            riskLevel = 'Medium Risk';
            riskClass = 'medium-risk';
        } else {
            riskLevel = 'Low Risk';
            riskClass = 'low-risk';
        }
        
        // Update risk level display
        const riskLevelElement = document.getElementById('riskLevel');
        riskLevelElement.textContent = riskLevel;
        riskLevelElement.className = `risk-level ${riskClass}`;
        
        // Update risk score
        document.getElementById('riskScore').textContent = `${overallRisk.toFixed(1)}%`;
        
        // Update disease risks
        document.getElementById('heartRisk').textContent = `${heartRiskPercent.toFixed(1)}%`;
        document.getElementById('diabetesRisk').textContent = `${diabetesRiskPercent.toFixed(1)}%`;
        
        // Update confidence meter
        const confidence = this.calculateConfidence(formData);
        const confidenceFill = document.getElementById('confidenceFill');
        const confidenceText = document.getElementById('confidenceText');
        
        confidenceFill.style.width = `${confidence}%`;
        confidenceText.textContent = `${confidence}% confident`;
        
        // Emergency Mode
        const emergency = document.getElementById('emergencyBanner');
        if (overallRisk >= 80) {
            if (emergency) {
                emergency.style.display = 'block';
                const link = document.getElementById('findHospitals');
                if (link) {
                    const q = encodeURIComponent('hospitals near me');
                    link.href = `https://www.google.com/maps/search/?api=1&query=${q}`;
                }
                const nums = document.getElementById('emergencyNumbers');
                if (nums) nums.textContent = '911 (US) | 108 (IN)';
            }
        } else if (emergency) {
            emergency.style.display = 'none';
        }

        // Generate and display recommendations
        const recommendations = this.generateRecommendations(overallRisk, formData);
        this.displayRecommendations(recommendations);

        // Food suggestions
        const foods = this.generateFoodSuggestions?.({ bmi: formData[11], bp: formData[3], fbs: formData[5], chol: formData[4] });
        if (foods) this.renderFoodSuggestions?.(foods.eat, foods.avoid);

        // Score and badges
        const score = this.computeHealthScore?.({ heart: heartRiskPercent, diabetes: diabetesRiskPercent, bmi: formData[11], bp: formData[3] });
        if (typeof score === 'number') {
            const hs = document.getElementById('healthScore');
            if (hs) hs.textContent = `${score}`;
            this.renderBadges?.(score, overallRisk);
        }

        // Motivational quote
        const q = document.getElementById('quote');
        if (q && Array.isArray(this.quotes)) {
            q.textContent = `“${this.quotes[Math.floor(Math.random() * this.quotes.length)]}”`;
        }

        // Charts
        this.updateRiskPie?.(heartRiskPercent, diabetesRiskPercent);
        this.updateRiskGauge?.(overallRisk);
        this.updateVitalsLine?.(this.mockVitalsSeries?.(formData) || []);
        
        // Animate results appearance
        predictionResults.style.animation = 'fadeInUp 0.8s ease-out';
        
        // Scroll to results
        predictionResults.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    // Calculate confidence level
    calculateConfidence(data) {
        // Simple confidence calculation based on data completeness and ranges
        let confidence = 70; // Base confidence
        
        // Age confidence
        const age = data[0];
        if (age >= 30 && age <= 70) confidence += 10;
        else if (age >= 20 && age <= 80) confidence += 5;
        
        // Blood pressure confidence
        const bp = data[3];
        if (bp >= 90 && bp <= 140) confidence += 10;
        else if (bp >= 80 && bp <= 160) confidence += 5;
        
        // BMI confidence
        const bmi = data[11];
        if (bmi >= 18.5 && bmi <= 30) confidence += 10;
        else if (bmi >= 16 && bmi <= 35) confidence += 5;
        
        return Math.min(confidence, 95);
    }

    // Generate health recommendations
    generateRecommendations(riskLevel, data) {
        const recommendations = [];
        
        if (riskLevel >= 70) {
            recommendations.push(
                'Schedule a doctor appointment soon',
                'Monitor your blood pressure daily',
                'Consider lifestyle changes like diet and exercise',
                'Avoid smoking and excessive alcohol'
            );
        } else if (riskLevel >= 40) {
            recommendations.push(
                'Get regular health checkups',
                'Maintain a healthy diet',
                'Exercise at least 30 minutes daily',
                'Monitor your health indicators'
            );
        } else {
            recommendations.push(
                'Keep up your healthy lifestyle!',
                'Continue regular exercise',
                'Maintain balanced nutrition',
                'Get annual health checkups'
            );
        }
        
        // Add specific recommendations based on data
        const age = data[0];
        const bmi = data[11];
        const bp = data[3];
        
        if (age > 50) {
            recommendations.push('Consider more frequent health screenings');
        }
        
        if (bmi > 25) {
            recommendations.push('Focus on maintaining a healthy weight');
        }
        
        if (bp > 140) {
            recommendations.push('Work on lowering your blood pressure');
        }
        
        return recommendations;
    }

    // Display recommendations
    displayRecommendations(recommendations) {
        const recommendationsList = document.getElementById('recommendationsList');
        recommendationsList.innerHTML = '';
        
        recommendations.forEach((recommendation, index) => {
            const li = document.createElement('li');
            li.textContent = recommendation;
            li.style.animationDelay = `${index * 0.1}s`;
            recommendationsList.appendChild(li);
        });
    }

    // Show loading state
    showLoading() {
        const submitBtn = document.getElementById('submitForm');
        submitBtn.innerHTML = '<span class="loading"></span> Checking Health...';
        submitBtn.disabled = true;
    }

    // Hide loading state
    hideLoading() {
        const submitBtn = document.getElementById('submitForm');
        submitBtn.innerHTML = '<i class="fas fa-check me-2"></i>Check My Health';
        submitBtn.disabled = false;
    }

    // Show error message
    showError(message) {
        // Create and show error alert
        const alertDiv = document.createElement('div');
        alertDiv.className = 'alert alert-danger alert-dismissible fade show';
        alertDiv.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        
        const form = document.getElementById('predictionForm');
        form.parentNode.insertBefore(alertDiv, form);
        
        // Auto-dismiss after 5 seconds
        setTimeout(() => {
            if (alertDiv.parentNode) {
                alertDiv.remove();
            }
        }, 5000);
    }

    // Reset form
    resetForm() {
        document.getElementById('predictionForm').reset();
        document.getElementById('resultsContainer').style.display = 'block';
        document.getElementById('predictionResults').style.display = 'none';
        
        // Reset to first step
        this.currentStep = 1;
        this.updateStepDisplay();
        this.updateNavigationButtons();
        
        // Clear any error states
        document.querySelectorAll('.is-invalid').forEach(input => {
            input.classList.remove('is-invalid');
        });
        
        document.querySelectorAll('.invalid-feedback').forEach(error => {
            error.remove();
        });
        
        // Show success message
        this.showSuccessMessage('Form reset successfully!');
    }

    // Show success message
    showSuccessMessage(message) {
        const alertDiv = document.createElement('div');
        alertDiv.className = 'alert alert-success alert-dismissible fade show';
        alertDiv.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        
        const form = document.getElementById('predictionForm');
        form.parentNode.insertBefore(alertDiv, form);
        
        // Auto-dismiss after 3 seconds
        setTimeout(() => {
            if (alertDiv.parentNode) {
                alertDiv.remove();
            }
        }, 3000);
    }

    // Export PDF report
    exportPDF() {
        try {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();
            
            // Add title
            doc.setFontSize(20);
            doc.text('Health Check Report', 105, 20, { align: 'center' });
            
            // Add date
            doc.setFontSize(12);
            doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 40);
            
            // Patient info
            const age = document.getElementById('age').value;
            const gender = document.getElementById('gender').value === '1' ? 'Male' : 'Female';
            const bmi = document.getElementById('bmi').value;
            const bp = document.getElementById('restingBP').value;
            doc.text(`Patient: Age ${age}, Gender ${gender}, BMI ${bmi}, BP ${bp}`, 20, 50);

            // Add risk level and risks
            const riskLevel = document.getElementById('riskLevel').textContent;
            doc.setFontSize(16);
            doc.text(`Risk Level: ${riskLevel}`, 20, 65);
            const riskScore = document.getElementById('riskScore').textContent;
            const heart = document.getElementById('heartRisk').textContent;
            const diab = document.getElementById('diabetesRisk').textContent;
            doc.setFontSize(12);
            doc.text(`Overall: ${riskScore}`, 20, 75);
            doc.text(`Heart Disease Risk: ${heart}`, 20, 85);
            doc.text(`Diabetes Risk: ${diab}`, 20, 95);
            
            // Add recommendations
            doc.setFontSize(14);
            doc.text('Recommendations:', 20, 110);
            
            const recommendations = document.querySelectorAll('#recommendationsList li');
            let yPos = 120;
            recommendations.forEach((rec, index) => {
                if (yPos > 250) {
                    doc.addPage();
                    yPos = 20;
                }
                doc.setFontSize(12);
                doc.text(`${index + 1}. ${rec.textContent}`, 25, yPos);
                yPos += 10;
            });

            // Food suggestions
            const eat = Array.from(document.querySelectorAll('#foodsEat li')).map(li => li.textContent);
            const avoid = Array.from(document.querySelectorAll('#foodsAvoid li')).map(li => li.textContent);
            if (yPos > 230) { doc.addPage(); yPos = 20; }
            doc.setFontSize(14);
            doc.text('Food Suggestions:', 20, yPos); yPos += 10;
            doc.setFontSize(12);
            doc.text('Eat:', 25, yPos); yPos += 8;
            eat.forEach(f => { doc.text(`• ${f}`, 30, yPos); yPos += 7; });
            doc.text('Avoid:', 25, yPos); yPos += 8;
            avoid.forEach(f => { doc.text(`• ${f}`, 30, yPos); yPos += 7; });

            // Disclaimer & quote
            if (yPos > 230) { doc.addPage(); yPos = 20; }
            doc.setFontSize(10);
            doc.text('Disclaimer: This is not a diagnosis. Please consult a doctor.', 20, yPos + 10);
            const quote = document.getElementById('quote')?.textContent || '';
            doc.text(`Quote: ${quote}`, 20, yPos + 20, { maxWidth: 170 });
            
            // Save PDF
            doc.save('health-check-report.pdf');
            
            this.showSuccessMessage('PDF report downloaded successfully!');
        } catch (error) {
            console.error('PDF export error:', error);
            this.showError('Failed to export PDF. Please try again.');
        }
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const healthPredictor = new HealthPredictor();
    
    // Add shake animation CSS
    const style = document.createElement('style');
    style.textContent = `
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-5px); }
            75% { transform: translateX(5px); }
        }
        
        .form-control.has-content {
            border-color: var(--success-color);
            background-color: rgba(16, 185, 129, 0.05);
        }
        
        .risk-level.high-risk {
            background: linear-gradient(135deg, var(--danger-color), #dc2626);
            color: white;
            animation: pulse 2s infinite;
        }
        
        .risk-level.medium-risk {
            background: linear-gradient(135deg, var(--warning-color), #d97706);
            color: white;
        }
        
        .risk-level.low-risk {
            background: linear-gradient(135deg, var(--success-color), #059669);
            color: white;
        }
    `;
    document.head.appendChild(style);
    
    // Add scroll effects
    window.addEventListener('scroll', () => {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 100) {
            navbar.style.background = 'rgba(255, 255, 255, 0.98)';
            navbar.style.boxShadow = 'var(--shadow-md)';
        } else {
            navbar.style.background = 'rgba(255, 255, 255, 0.95)';
            navbar.style.boxShadow = 'none';
        }
    });
    
    // Add intersection observer for animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'fadeInUp 0.8s ease-out';
            }
        });
    }, observerOptions);
    
    // Observe elements for animation
    document.querySelectorAll('.info-card, .form-card, .results-card').forEach(el => {
        observer.observe(el);
    });
});

// Additional helpers injected after class for modularity
HealthPredictor.prototype.toast = function (message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return alert(message);
    const toastEl = document.createElement('div');
    toastEl.className = 'toast align-items-center text-bg-' + (type === 'success' ? 'success' : type === 'danger' ? 'danger' : type === 'warning' ? 'warning' : 'secondary') + ' border-0 show';
    toastEl.setAttribute('role', 'alert');
    toastEl.innerHTML = `<div class="d-flex"><div class="toast-body">${message}</div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button></div>`;
    container.appendChild(toastEl);
    setTimeout(() => { if (toastEl.parentNode) toastEl.remove(); }, 4000);
};

HealthPredictor.prototype.exportReportsPdf = function () {
    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        doc.setFontSize(18); doc.text('HealthAI Progress Report', 105, 16, { align: 'center' });
        doc.setFontSize(12); doc.text(`Generated on: ${new Date().toLocaleString()}`, 20, 26);
        doc.text('This is a summary of your recent vitals and activity.', 20, 36);
        doc.save('health-progress-report.pdf');
        this.toast('Report exported successfully!', 'success');
    } catch { this.toast('Failed to export report', 'danger'); }
};

HealthPredictor.prototype.shareViaEmail = function () {
    const subject = encodeURIComponent('My HealthAI Report');
    const body = encodeURIComponent('Please find my health report attached or view it in the app.');
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
};
HealthPredictor.prototype.generateFoodSuggestions = function ({ bmi, bp, fbs, chol }) {
    const eat = new Set(['Oats', 'Leafy greens', 'Berries', 'Nuts', 'Olive oil', 'Whole grains']);
    const avoid = new Set(['Sugary drinks', 'Refined carbs', 'Fried foods']);
    if (bmi > 25) { eat.add('High-fiber foods'); avoid.add('Processed snacks'); }
    if (bp > 140) { eat.add('Bananas'); eat.add('Spinach'); avoid.add('Excess salt'); }
    if (fbs === 1) { eat.add('Whole grains'); avoid.add('Soft drinks'); }
    if (chol > 220) { eat.add('Fatty fish'); avoid.add('Red meat'); }
    return { eat: Array.from(eat), avoid: Array.from(avoid) };
};

HealthPredictor.prototype.renderFoodSuggestions = function (eat, avoid) {
    const eatEl = document.getElementById('foodsEat');
    const avoidEl = document.getElementById('foodsAvoid');
    if (!eatEl || !avoidEl) return;
    eatEl.innerHTML = '';
    avoidEl.innerHTML = '';
    eat.forEach(f => { const li = document.createElement('li'); li.textContent = f; eatEl.appendChild(li); });
    avoid.forEach(f => { const li = document.createElement('li'); li.textContent = f; avoidEl.appendChild(li); });
};

HealthPredictor.prototype.initCharts = function () {
    const ctxPie = document.getElementById('riskPie');
    if (ctxPie) {
        this.riskPieChart = new Chart(ctxPie, {
            type: 'pie',
            data: { labels: ['Heart', 'Diabetes'], datasets: [{ data: [0, 0], backgroundColor: ['#ef4444', '#f59e0b'] }] },
            options: { responsive: true }
        });
    }
    const ctxGauge = document.getElementById('riskGauge');
    if (ctxGauge) {
        this.riskGaugeChart = new Chart(ctxGauge, {
            type: 'doughnut',
            data: {
                labels: ['Risk', 'Remaining'],
                datasets: [{ data: [0, 100], backgroundColor: ['#ef4444', '#e5e7eb'], borderWidth: 0, circumference: 180, rotation: -90 }]
            },
            options: {
                responsive: true,
                cutout: '70%',
                plugins: { legend: { display: false }, tooltip: { enabled: false } }
            }
        });
    }
    const ctxLine = document.getElementById('vitalsLine');
    if (ctxLine) {
        this.vitalsLineChart = new Chart(ctxLine, {
            type: 'line',
            data: { labels: [], datasets: [{ label: 'Heart Rate', data: [], borderColor: '#6366f1' }] },
            options: { responsive: true, scales: { y: { beginAtZero: false } } }
        });
    }
    const ctxHist = document.getElementById('historyChart');
    if (ctxHist) {
        this.historyChart = new Chart(ctxHist, {
            type: 'line',
            data: { labels: [], datasets: [
                { label: 'Heart Risk %', data: [], borderColor: '#ef4444' },
                { label: 'Diabetes Risk %', data: [], borderColor: '#f59e0b' }
            ] },
            options: { responsive: true }
        });
    }
};

HealthPredictor.prototype.updateRiskPie = function (heart, diab) {
    if (!this.riskPieChart) return;
    this.riskPieChart.data.datasets[0].data = [Math.round(heart), Math.round(diab)];
    this.riskPieChart.update();
};

HealthPredictor.prototype.updateRiskGauge = function (overall) {
    if (!this.riskGaugeChart) return;
    const val = Math.max(0, Math.min(100, Math.round(overall)));
    this.riskGaugeChart.data.datasets[0].data = [val, 100 - val];
    this.riskGaugeChart.update();
};

HealthPredictor.prototype.updateVitalsLine = function (series) {
    if (!this.vitalsLineChart) return;
    this.vitalsLineChart.data.labels = series.map((_, i) => `t${i + 1}`);
    this.vitalsLineChart.data.datasets[0].data = series;
    this.vitalsLineChart.update();
};

HealthPredictor.prototype.mockVitalsSeries = function (formData) {
    const base = formData?.[7] || 80;
    return Array.from({ length: 12 }).map(() => Math.max(55, Math.round(base - 40 + Math.random() * 30)));
};

HealthPredictor.prototype.saveHistory = function ({ heartPct, diabPct }) {
    const record = { ts: new Date().toISOString(), heart: heartPct, diabetes: diabPct };
    this.history.push(record);
    try { localStorage.setItem('health_history', JSON.stringify(this.history)); } catch {}
    this.renderHistory?.();
};

HealthPredictor.prototype.renderHistory = function () {
    const list = document.getElementById('historyList');
    if (list) {
        list.innerHTML = this.history.slice(-5).reverse().map(h => `<div class="small text-muted">${new Date(h.ts).toLocaleString()} — Heart: ${h.heart}% | Diabetes: ${h.diabetes}%</div>`).join('');
    }
    if (this.historyChart) {
        const labels = this.history.map(h => new Date(h.ts).toLocaleDateString());
        this.historyChart.data.labels = labels;
        this.historyChart.data.datasets[0].data = this.history.map(h => h.heart);
        this.historyChart.data.datasets[1].data = this.history.map(h => h.diabetes);
        this.historyChart.update();
    }
};

HealthPredictor.prototype.restoreLocalState = function () {
    try {
        const h = JSON.parse(localStorage.getItem('health_history') || '[]');
        this.history = Array.isArray(h) ? h : [];
        this.renderHistory?.();
    } catch {}
};

HealthPredictor.prototype.computeHealthScore = function ({ heart, diabetes, bmi, bp }) {
    let score = 100 - Math.round((heart + diabetes) / 2 * 0.6) - (bmi > 25 ? 10 : 0) - (bp > 140 ? 10 : 0);
    return Math.max(0, Math.min(100, score));
};

HealthPredictor.prototype.renderBadges = function (score, overallRisk) {
    const b = document.getElementById('badges');
    if (!b) return;
    b.innerHTML = '';
    const add = (label, cls) => { const s = document.createElement('span'); s.className = `badge ${cls}`; s.textContent = label; b.appendChild(s); };
    if (score >= 80) add('Excellent', 'bg-success');
    if (score >= 60 && score < 80) add('Good', 'bg-info');
    if (overallRisk < 40) add('Low Risk', 'bg-primary');
    if (overallRisk >= 70) add('See Doctor', 'bg-danger');
};

HealthPredictor.prototype.applyI18n = function (lang) {
    const disc = document.getElementById('disclaimer');
    if (!disc) return;
    const map = {
        en: 'This is not a diagnosis. Please consult a doctor.',
        hi: 'यह निदान नहीं है। कृपया डॉक्टर से परामर्श करें।',
        te: 'ఇది నిర్ధారణ కాదు. దయచేసి డాక్టర్‌ని సంప్రదించండి.',
        ta: 'இது ஒரு கண்டறிதல் அல்ல. மருத்துவரை அணுகவும்.',
        es: 'Esto no es un diagnóstico. Consulte a un médico.'
    };
    disc.textContent = map[lang] || map.en;
};

HealthPredictor.prototype.handleSymptomMessage = function () {
    const input = document.getElementById('symptomInput');
    const text = (input?.value || '').trim();
    if (!text) return;
    this.appendChat?.('user', text);
    const reply = this.symptomInference?.(text) || '';
    setTimeout(() => { this.appendChat?.('bot', `${reply} This is not a diagnosis. Please consult a doctor.`); }, 250);
    input.value = '';
};

HealthPredictor.prototype.captureSymptomVoice = function () {
    try {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            this.showError('Speech recognition not supported in this browser.');
            return;
        }
        const recog = new SpeechRecognition();
        recog.lang = this.lang === 'hi' ? 'hi-IN' : this.lang === 'te' ? 'te-IN' : this.lang === 'ta' ? 'ta-IN' : this.lang === 'es' ? 'es-ES' : 'en-US';
        recog.interimResults = false;
        recog.maxAlternatives = 1;
        recog.onresult = (e) => {
            const text = e.results[0][0].transcript || '';
            const input = document.getElementById('symptomInput');
            if (input) input.value = text;
            this.handleSymptomMessage?.();
        };
        recog.onerror = () => this.showError('Could not capture voice. Try again.');
        recog.start();
    } catch (e) { this.showError('Voice capture failed.'); }
};

HealthPredictor.prototype.appendChat = function (role, text) {
    const box = document.getElementById('symptomChat');
    if (!box) return;
    const div = document.createElement('div');
    div.className = `mb-2 ${role === 'user' ? 'text-end' : 'text-start'}`;
    div.innerHTML = `<span class="badge ${role === 'user' ? 'bg-primary' : 'bg-secondary'}">${role === 'user' ? 'You' : 'HealthAI'}</span> <span class="ms-2">${text}</span>`;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
};

HealthPredictor.prototype.symptomInference = function (symptomsText) {
    const s = (symptomsText || '').toLowerCase();
    const mapping = [
        { keys: ['chest pain', 'pressure', 'tightness'], cond: 'Possible angina. If severe or persistent, seek urgent care.' },
        { keys: ['fatigue', 'tired'], cond: 'Could be anemia, thyroid issues, stress, or poor sleep.' },
        { keys: ['thirst', 'urinate', 'blurred vision'], cond: 'Possible high blood sugar.' },
        { keys: ['headache', 'dizzy', 'vision'], cond: 'Could be high blood pressure.' },
        { keys: ['cough', 'fever', 'sore throat'], cond: 'Could be viral infection.' }
    ];
    const hits = mapping.filter(m => m.keys.some(k => s.includes(k))).map(m => m.cond);
    return hits.length ? hits.join(' ') : 'Symptoms unclear. Provide more details (duration, severity).';
};

HealthPredictor.prototype.importWearableData = function () {
    const mock = { heartRate: this.randomSeries?.(12, 60, 120) || [], steps: 8000 + Math.round(Math.random() * 3000), sleepHours: 6 + Math.round(Math.random() * 3) };
    this.updateVitalsLine?.(mock.heartRate);
    this.showSuccessMessage?.(`Imported wearable data: steps ${mock.steps}, sleep ${mock.sleepHours}h.`);
};

HealthPredictor.prototype.randomSeries = function (n, min, max) {
    return Array.from({ length: n }).map(() => Math.round(min + Math.random() * (max - min)));
};

HealthPredictor.prototype.connectHeartRateSensor = async function () {
    try {
        if (!navigator.bluetooth) {
            this.showError('Web Bluetooth not supported on this device.');
            return;
        }
        const device = await navigator.bluetooth.requestDevice({ filters: [{ services: ['heart_rate'] }] });
        const server = await device.gatt.connect();
        const service = await server.getPrimaryService('heart_rate');
        const characteristic = await service.getCharacteristic('heart_rate_measurement');
        await characteristic.startNotifications();
        const samples = [];
        characteristic.addEventListener('characteristicvaluechanged', (event) => {
            const value = event.target.value;
            const hr = value.getUint8(1);
            samples.push(hr);
            if (samples.length > 30) samples.shift();
            this.updateVitalsLine?.(samples.slice());
        });
        this.showSuccessMessage('Heart rate sensor connected.');
    } catch (e) {
        this.showError('Failed to connect heart rate sensor.');
    }
};

// Text-to-Speech for recommendations
HealthPredictor.prototype.readOutRecommendations = function () {
    try {
        const synth = window.speechSynthesis;
        if (!synth) { this.showError('Text-to-Speech not supported.'); return; }
        const recs = Array.from(document.querySelectorAll('#recommendationsList li')).map(li => li.textContent);
        if (!recs.length) return;
        const text = recs.join('. ');
        const utter = new SpeechSynthesisUtterance(text);
        const langMap = { en: 'en-US', hi: 'hi-IN', te: 'te-IN', ta: 'ta-IN', es: 'es-ES' };
        utter.lang = langMap[this.lang] || 'en-US';
        synth.cancel();
        synth.speak(utter);
    } catch {}
};

// Tracker & gamification
HealthPredictor.prototype._ensureTrackerState = function () {
    if (!this.tracker) this.tracker = { water: 0, foods: [], exercise: 0 };
};

HealthPredictor.prototype.addWaterIntake = function () {
    this._ensureTrackerState();
    const v = parseInt(document.getElementById('waterIntake')?.value || '0') || 0;
    this.tracker.water += v;
    this.renderTracker?.();
    if (v >= 5) this.pushTrackerAlert?.('High water intake noted. Balance through the day.', 'info');
};

HealthPredictor.prototype.addFoodLog = function () {
    this._ensureTrackerState();
    const t = (document.getElementById('foodLog')?.value || '').trim();
    if (!t) return;
    this.tracker.foods.push({ item: t, ts: Date.now() });
    this.renderTracker?.();
    const unhealthy = ['burger', 'fries', 'pizza', 'soda', 'soft drink', 'fried'];
    if (unhealthy.some(u => t.toLowerCase().includes(u))) {
        this.pushTrackerAlert?.('Unhealthy food logged. Consider a healthier alternative.', 'warning');
    }
};

HealthPredictor.prototype.addExerciseMinutes = function () {
    this._ensureTrackerState();
    const v = parseInt(document.getElementById('exerciseMins')?.value || '0') || 0;
    this.tracker.exercise += v;
    this.renderTracker?.();
    if (v < 15) this.pushTrackerAlert?.('Try to target at least 30 minutes daily.', 'info');
};

HealthPredictor.prototype.renderTracker = function () {
    const list = document.getElementById('trackerList');
    if (!list) return;
    list.innerHTML = `Water: ${this.tracker.water} glasses | Exercise: ${this.tracker.exercise} mins | Foods: ${this.tracker.foods.map(f => f.item).join(', ')}`;
    this.renderChallenges?.();
};

HealthPredictor.prototype.pushTrackerAlert = function (msg, type) {
    const box = document.getElementById('trackerAlerts');
    if (!box) return;
    const div = document.createElement('div');
    div.className = `alert alert-${type === 'warning' ? 'warning' : type === 'danger' ? 'danger' : 'info'} my-1`;
    div.textContent = msg;
    box.appendChild(div);
    setTimeout(() => { if (div.parentNode) div.remove(); }, 4000);
};

HealthPredictor.prototype.renderChallenges = function () {
    const wrap = document.getElementById('challenges');
    if (!wrap) return;
    wrap.innerHTML = '';
    const challenges = [
        { id: 'steps5k', label: 'Walk 5000 steps', done: (this.tracker.exercise >= 30) },
        { id: 'water8', label: 'Drink 8 glasses water', done: (this.tracker.water >= 8) }
    ];
    challenges.forEach(c => {
        const span = document.createElement('span');
        span.className = `badge ${c.done ? 'bg-success' : 'bg-secondary'}`;
        span.textContent = c.label + (c.done ? ' ✓' : '');
        wrap.appendChild(span);
    });
};

// Utility: debounce
HealthPredictor.prototype.debounce = function (fn, wait) {
    let t;
    return (...args) => {
        clearTimeout(t);
        t = setTimeout(() => fn.apply(this, args), wait);
    };
};

