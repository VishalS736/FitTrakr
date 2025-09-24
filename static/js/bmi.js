document.getElementById('calculate-bmi').addEventListener('click', calculateBMI);

function calculateBMI() {
    // Use the shared IDs from the "Your Vitals" card
    const height = parseFloat(document.getElementById('height').value);
    const weight = parseFloat(document.getElementById('weight').value);

    if (isNaN(height) || isNaN(weight) || height <= 0 || weight <= 0) {
        alert('Please enter valid height and weight in the "Your Vitals" section.');
        return;
    }

    const bmi = (weight / ((height / 100) ** 2)).toFixed(1);
    let category, categoryClass;

    if (bmi < 18.5) {
        category = 'Underweight';
        categoryClass = 'underweight';
    } else if (bmi < 25) {
        category = 'Normal weight';
        categoryClass = 'normal';
    } else if (bmi < 30) {
        category = 'Overweight';
        categoryClass = 'overweight';
    } else {
        category = 'Obese';
        categoryClass = 'obese';
    }

    document.getElementById('bmi-result').innerHTML = `
        <p>Your BMI is:</p>
        <div class="bmi-value">${bmi}</div>
        <div class="bmi-category ${categoryClass}">${category}</div>
    `;
}