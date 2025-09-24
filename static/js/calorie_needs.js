document.getElementById('calculate-needs').addEventListener('click', calculateCalorieNeeds);

function calculateCalorieNeeds() {
    // Get inputs from the shared "Your Vitals" card and the calorie card
    const age = parseInt(document.getElementById('age').value);
    const gender = document.querySelector('input[name="gender"]:checked')?.value;
    const height = parseFloat(document.getElementById('height').value);
    const weight = parseFloat(document.getElementById('weight').value);
    const activityLevel = parseFloat(document.getElementById('activity-level').value);
    const goal = document.getElementById('goal').value;

    if (isNaN(age) || isNaN(height) || isNaN(weight) || !gender) {
        alert('Please fill in all personal details in the "Your Vitals" section.');
        return;
    }

    // 1. Calculate BMR (Revised Harris-Benedict Equation)
    let bmr;
    if (gender === 'male') {
        bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
    } else {
        bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
    }

    // 2. Calculate TDEE
    const tdee = Math.round(bmr * activityLevel);

    // 3. Adjust for Goal (0.25kg and 0.5kg)
    let adjustedCalories, goalText;
    switch(goal) {
        case 'loss-slow':
            adjustedCalories = tdee - 250; // Approx. 0.25kg/week deficit
            goalText = "Weight Loss (0.25kg/week)";
            break;
        case 'loss-fast':
            adjustedCalories = tdee - 500; // Approx. 0.5kg/week deficit
            goalText = "Weight Loss (0.5kg/week)";
            break;
        case 'gain-slow':
            adjustedCalories = tdee + 250; // Approx. 0.25kg/week surplus
            goalText = "Weight Gain (0.25kg/week)";
            break;
        case 'gain-fast':
            adjustedCalories = tdee + 500; // Approx. 0.5kg/week surplus
            goalText = "Weight Gain (0.5kg/week)";
            break;
        default:
            adjustedCalories = tdee;
            goalText = "Maintain Weight";
    }

    // 4. Calculate Macros
    const proteinPerKg = goal.includes('loss') ? 2.0 : 1.8;
    const proteinGrams = Math.round(weight * proteinPerKg);
    const proteinCalories = proteinGrams * 4;

    const fatGrams = Math.round((adjustedCalories * 0.25) / 9);
    const fatCalories = fatGrams * 9;

    const carbCalories = adjustedCalories - proteinCalories - fatCalories;
    const carbGrams = Math.round(carbCalories / 4);

    // 5. Display Results
    document.getElementById('calorie-result').innerHTML = `
        <div class="result-box-grid">
            <div class="result-item">
                <span>Base Calories (BMR)</span>
                <strong>${Math.round(bmr)} kcal</strong>
            </div>
            <div class="result-item">
                <span>Maintenance (TDEE)</span>
                <strong>${tdee} kcal</strong>
            </div>
            <div class="result-item highlight">
                <span>Your Target for ${goalText}</span>
                <strong>${adjustedCalories} kcal/day</strong>
            </div>
        </div>
        
        <div class="macros-display" style="margin-top: 1rem;">
            <div class="macro-box protein">
                <span>Protein</span>
                <strong>${proteinGrams}g</strong>
            </div>
            <div class="macro-box carbs">
                <span>Carbs</span>
                <strong>${carbGrams}g</strong>
            </div>
            <div class="macro-box fat">
                <span>Fat</span>
                <strong>${fatGrams}g</strong>
            </div>
        </div>
    `;

    // Update global calorie goal in the daily log section
    document.getElementById('calorie-goal').textContent = adjustedCalories;
}