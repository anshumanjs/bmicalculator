// BMI Calculator - Main JavaScript
document.addEventListener('DOMContentLoaded', function () {
    // ===== DOM Elements =====
    const metricBtn = document.getElementById('metricBtn');
    const imperialBtn = document.getElementById('imperialBtn');
    const toggleSlider = document.getElementById('toggleSlider');
    const metricHeight = document.getElementById('metricHeight');
    const imperialHeight = document.getElementById('imperialHeight');
    const metricWeight = document.getElementById('metricWeight');
    const imperialWeight = document.getElementById('imperialWeight');
    const calculateBtn = document.getElementById('calculateBtn');
    const resultSection = document.getElementById('resultSection');
    const bmiValue = document.getElementById('bmiValue');
    const categoryBadge = document.getElementById('categoryBadge');
    const categoryIcon = document.getElementById('categoryIcon');
    const categoryText = document.getElementById('categoryText');
    const infoText = document.getElementById('infoText');
    const gaugeNeedle = document.getElementById('gaugeNeedle');
    const resetBtn = document.getElementById('resetBtn');

    // Input elements
    const heightCm = document.getElementById('heightCm');
    const heightFt = document.getElementById('heightFt');
    const heightIn = document.getElementById('heightIn');
    const weightKg = document.getElementById('weightKg');
    const weightLbs = document.getElementById('weightLbs');

    let currentUnit = 'metric';

    // ===== BMI Categories =====
    const categories = {
        underweight: {
            label: 'Underweight',
            icon: '⚠️',
            color: '#17a2b8',
            info: 'Your BMI suggests you are underweight. Consider consulting a healthcare provider about a balanced nutrition plan to reach a healthier weight.',
            class: 'underweight'
        },
        normal: {
            label: 'Normal Weight',
            icon: '✅',
            color: '#28a745',
            info: 'Great job! Your BMI is within the healthy range. Maintain your current lifestyle with balanced nutrition and regular exercise.',
            class: 'normal'
        },
        overweight: {
            label: 'Overweight',
            icon: '⚡',
            color: '#ffc107',
            info: 'Your BMI indicates you are slightly overweight. Consider incorporating more physical activity and mindful eating into your routine.',
            class: 'overweight'
        },
        obese: {
            label: 'Obese',
            icon: '🔴',
            color: '#dc3545',
            info: 'Your BMI falls in the obese range. It is recommended to consult a healthcare professional for personalized guidance on diet and exercise.',
            class: 'obese'
        }
    };

    // ===== Unit Toggle =====
    metricBtn.addEventListener('click', () => switchUnit('metric'));
    imperialBtn.addEventListener('click', () => switchUnit('imperial'));

    function switchUnit(unit) {
        if (currentUnit === unit) return;
        currentUnit = unit;

        if (unit === 'metric') {
            metricBtn.classList.add('active');
            imperialBtn.classList.remove('active');
            toggleSlider.classList.remove('right');
            metricHeight.classList.remove('hidden');
            imperialHeight.classList.add('hidden');
            metricWeight.classList.remove('hidden');
            imperialWeight.classList.add('hidden');
        } else {
            imperialBtn.classList.add('active');
            metricBtn.classList.remove('active');
            toggleSlider.classList.add('right');
            metricHeight.classList.add('hidden');
            imperialHeight.classList.remove('hidden');
            metricWeight.classList.add('hidden');
            imperialWeight.classList.remove('hidden');
        }

        // Hide result when switching units
        resultSection.classList.add('hidden');
        clearErrors();
    }

    // ===== Calculate BMI =====
    calculateBtn.addEventListener('click', calculateBMI);

    // Allow Enter key to trigger calculation
    document.querySelectorAll('input[type="number"]').forEach(input => {
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') calculateBMI();
        });
    });

    function calculateBMI() {
        clearErrors();
        let heightM, weightKgVal;

        if (currentUnit === 'metric') {
            const cm = parseFloat(heightCm.value);
            const kg = parseFloat(weightKg.value);

            if (!cm || cm <= 0) {
                showError(heightCm);
                return;
            }
            if (!kg || kg <= 0) {
                showError(weightKg);
                return;
            }

            heightM = cm / 100;
            weightKgVal = kg;
        } else {
            const ft = parseFloat(heightFt.value) || 0;
            const inches = parseFloat(heightIn.value) || 0;
            const lbs = parseFloat(weightLbs.value);

            if (ft <= 0 && inches <= 0) {
                showError(heightFt);
                showError(heightIn);
                return;
            }
            if (!lbs || lbs <= 0) {
                showError(weightLbs);
                return;
            }

            const totalInches = (ft * 12) + inches;
            heightM = totalInches * 0.0254;
            weightKgVal = lbs * 0.453592;
        }

        const bmi = weightKgVal / (heightM * heightM);
        displayResult(bmi);
    }

    // ===== Display Result =====
    function displayResult(bmi) {
        const bmiRounded = Math.round(bmi * 10) / 10;
        const category = getCategory(bmi);

        // Show result section
        resultSection.classList.remove('hidden');

        // Animate BMI value
        animateValue(bmiValue, 0, bmiRounded, 800);

        // Set category badge
        categoryBadge.className = 'category-badge ' + category.class;
        categoryIcon.textContent = category.icon;
        categoryText.textContent = category.label;

        // Set info text
        infoText.textContent = category.info;

        // Set BMI value color
        setTimeout(() => {
            bmiValue.style.color = category.color;
        }, 400);

        // Animate gauge needle
        animateNeedle(bmi);

        // Scroll to result
        setTimeout(() => {
            resultSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 100);
    }

    // ===== Get Category =====
    function getCategory(bmi) {
        if (bmi < 18.5) return categories.underweight;
        if (bmi < 25) return categories.normal;
        if (bmi < 30) return categories.overweight;
        return categories.obese;
    }

    // ===== Animate Value =====
    function animateValue(element, start, end, duration) {
        const startTime = performance.now();

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Ease out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = start + (end - start) * eased;

            element.textContent = current.toFixed(1);

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }

        requestAnimationFrame(update);
    }

    // ===== Animate Gauge Needle =====
    function animateNeedle(bmi) {
        // Map BMI to angle: 10 -> -90deg, 40 -> 90deg
        // Clamp BMI between 10 and 40 for gauge display
        const clampedBmi = Math.max(10, Math.min(40, bmi));
        const targetAngle = ((clampedBmi - 10) / 30) * 180 - 90;

        let currentAngle = -90;
        const startTime = performance.now();
        const duration = 1000;

        function animate(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Ease out elastic-like
            const eased = 1 - Math.pow(1 - progress, 4);
            currentAngle = -90 + (targetAngle + 90) * eased;

            gaugeNeedle.setAttribute('transform', `rotate(${currentAngle}, 100, 100)`);

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        }

        requestAnimationFrame(animate);
    }

    // ===== Error Handling =====
    function showError(inputEl) {
        inputEl.classList.add('input-error', 'shake');
        inputEl.focus();
        setTimeout(() => {
            inputEl.classList.remove('shake');
        }, 500);
    }

    function clearErrors() {
        document.querySelectorAll('.input-error').forEach(el => {
            el.classList.remove('input-error');
        });
    }

    // ===== Reset =====
    resetBtn.addEventListener('click', () => {
        heightCm.value = '';
        heightFt.value = '';
        heightIn.value = '';
        weightKg.value = '';
        weightLbs.value = '';
        resultSection.classList.add('hidden');
        bmiValue.style.color = '';
        gaugeNeedle.setAttribute('transform', 'rotate(-90, 100, 100)');
        clearErrors();
    });

    // ===== Input validation - only allow valid numbers =====
    document.querySelectorAll('input[type="number"]').forEach(input => {
        input.addEventListener('input', () => {
            input.classList.remove('input-error');
        });
    });
});