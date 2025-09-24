document.addEventListener('DOMContentLoaded', function() {
    // --- THEME SWITCHER ---
    const themeToggle = document.getElementById('theme-toggle');
    const currentTheme = localStorage.getItem('theme');

    if (currentTheme === 'dark') {
        document.body.classList.add('dark-mode');
        themeToggle.checked = true;
    }

    themeToggle.addEventListener('change', function() {
        if (this.checked) {
            document.body.classList.add('dark-mode');
            localStorage.setItem('theme', 'dark');
        } else {
            document.body.classList.remove('dark-mode');
            localStorage.setItem('theme', 'light');
        }
    });

    // --- FOOD SEARCH ---
    const foodSearch = document.getElementById('food-search');
    const suggestions = document.getElementById('food-suggestions');
    let searchTimeout;

    foodSearch.addEventListener('input', function() {
        clearTimeout(searchTimeout);
        const searchTerm = this.value.toLowerCase();
        
        if (searchTerm.length < 2) {
            suggestions.innerHTML = '';
            suggestions.style.display = 'none';
            return;
        }

        // Debounce the API call
        searchTimeout = setTimeout(async () => {
            try {
                const response = await fetch(`/api/foods?q=${searchTerm}`);
                if (!response.ok) return;
                const matches = await response.json();
                
                suggestions.innerHTML = '';
                if (matches.length > 0) {
                    matches.forEach(food => {
                        const li = document.createElement('li');
                        li.textContent = food.name;
                        li.addEventListener('click', () => {
                            foodSearch.value = food.name;
                            suggestions.style.display = 'none';
                        });
                        suggestions.appendChild(li);
                    });
                    suggestions.style.display = 'block';
                } else {
                    suggestions.style.display = 'none';
                }
            } catch (error) {
                console.error("Food search failed:", error);
            }
        }, 300); // 300ms delay
    });

    document.addEventListener('click', (e) => {
        if (e.target !== foodSearch) suggestions.style.display = 'none';
    });

    // --- NUTRITION CALCULATOR ---
    document.getElementById('calculate-nutrition').addEventListener('click', async function() {
        const foodName = document.getElementById('food-search').value;
        const serving = parseFloat(document.getElementById('serving').value);

        if (!foodName || isNaN(serving) || serving <= 0) {
            alert('Please select a food and enter a valid serving size.');
            return;
        }
        
        try {
            const response = await fetch(`/api/food/${encodeURIComponent(foodName)}`);
            if (!response.ok) throw new Error('Food not found in database');
            const food = await response.json();
            
            const ratio = serving / 100;
            const resultHTML = `
                <h3>Nutrition for ${serving}g of ${foodName}</h3>
                <div class="macros-display">
                    <div class="macro-box"><span>Calories</span><strong>${Math.round(food.calories * ratio)}</strong></div>
                    <div class="macro-box"><span>Protein</span><strong>${(food.protein * ratio).toFixed(1)}g</strong></div>
                    <div class="macro-box"><span>Carbs</span><strong>${(food.carbs * ratio).toFixed(1)}g</strong></div>
                    <div class="macro-box"><span>Fat</span><strong>${(food.fat * ratio).toFixed(1)}g</strong></div>
                </div>`;
            document.getElementById('nutrition-result').innerHTML = resultHTML;
        } catch (error) {
            alert(error.message);
            console.error("Nutrition calculation failed:", error);
        }
    });
});