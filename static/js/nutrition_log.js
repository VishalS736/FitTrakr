class NutritionLog {
    constructor() {
        this.log = [];
        this.tbody = document.querySelector('#daily-log-table tbody');

        // Listen for login/logout events to refresh the log
        document.addEventListener('userLoggedIn', () => this.init());
        document.addEventListener('userLoggedOut', () => this.clearUI());
    }

    async init() {
        document.getElementById('add-to-log').onclick = () => this.addToLog();
        document.getElementById('clear-log').onclick = () => this.clearLog();
        document.getElementById('view-weekly').onclick = () => this.viewWeekly();
        await this.fetchLog();
    }

    async fetchLog() {
        try {
            const response = await fetch('/api/log');
            if (!response.ok) throw new Error('Could not fetch log.');
            this.log = await response.json();
            this.renderLog();
        } catch (error) {
            console.error("Fetch Log Error:", error);
        }
    }
    
    async addToLog() {
        const foodName = document.getElementById('food-search').value.trim();
        const serving = parseFloat(document.getElementById('serving').value);

        if (!foodName || isNaN(serving) || serving <= 0) {
            alert("Please select a food and enter a valid serving size.");
            return;
        }

        try {
            const foodResponse = await fetch(`/api/food/${encodeURIComponent(foodName)}`);
            if (!foodResponse.ok) throw new Error("Food not found in database.");
            const food = await foodResponse.json();

            const ratio = serving / 100;
            const newEntryData = {
                name: foodName,
                serving: serving,
                calories: Math.round(food.calories * ratio),
                protein: parseFloat((food.protein * ratio).toFixed(1)),
                carbs: parseFloat((food.carbs * ratio).toFixed(1)),
                fat: parseFloat((food.fat * ratio).toFixed(1))
            };

            const addResponse = await fetch('/api/log', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newEntryData)
            });
            
            if (!addResponse.ok) throw new Error("Failed to add log entry.");
            
            const addedEntry = await addResponse.json();
            newEntryData.id = addedEntry.id;
            this.log.push(newEntryData);
            this.renderLog();

            document.getElementById('food-search').value = "";
            document.getElementById('serving').value = "";
            document.getElementById('nutrition-result').innerHTML = "";

        } catch (error) {
            alert(error.message);
            console.error("Add to Log Error:", error);
        }
    }

    renderLog() {
        this.tbody.innerHTML = '';
        let totals = { calories: 0, protein: 0, carbs: 0, fat: 0 };

        this.log.forEach(item => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${item.name}</td><td>${item.serving}g</td>
                <td>${item.calories}</td><td>${item.protein}g</td>
                <td>${item.carbs}g</td><td>${item.fat}g</td>
                <td><button class="delete-btn" data-id="${item.id}"><i class="fas fa-trash"></i></button></td>`;
            this.tbody.appendChild(row);
            Object.keys(totals).forEach(key => totals[key] += item[key]);
        });

        document.getElementById('total-calories').textContent = Math.round(totals.calories);
        document.getElementById('total-protein').textContent = totals.protein.toFixed(1);
        document.getElementById('total-carbs').textContent = totals.carbs.toFixed(1);
        document.getElementById('total-fat').textContent = totals.fat.toFixed(1);

        this.tbody.querySelectorAll('.delete-btn').forEach(btn => {
            btn.onclick = (e) => this.deleteEntry(parseInt(e.currentTarget.dataset.id));
        });
    }

    async deleteEntry(id) {
        try {
            const response = await fetch(`/api/log/${id}`, { method: 'DELETE' });
            if (!response.ok) throw new Error('Failed to delete entry.');
            this.log = this.log.filter(item => item.id !== id);
            this.renderLog();
        } catch (error) {
            alert(error.message);
        }
    }

    async viewWeekly() {
        try {
            const response = await fetch('/api/weekly-summary');
            if (!response.ok) throw new Error('Failed to fetch weekly summary.');
            const summary = await response.json();
            
            let weeklyHTML = `<div class="weekly-summary"><h3>Weekly Summary</h3><table>
                <tr><th>Date</th><th>Calories</th><th>Protein</th><th>Carbs</th><th>Fat</th></tr>`;

            Object.entries(summary).sort().reverse().forEach(([date, totals]) => {
                weeklyHTML += `<tr>
                    <td>${date}</td><td>${Math.round(totals.calories)}</td>
                    <td>${totals.protein.toFixed(1)}g</td><td>${totals.carbs.toFixed(1)}g</td>
                    <td>${totals.fat.toFixed(1)}g</td></tr>`;
            });

            weeklyHTML += `</table></div>`;
            document.getElementById('nutrition-result').innerHTML = weeklyHTML;
        } catch (error) {
            alert(error.message);
        }
    }

    clearUI() {
        this.log = [];
        this.renderLog();
        document.getElementById('nutrition-result').innerHTML = '';
    }
    
    // Clear log is not implemented in backend for simplicity, but could be added
    clearLog() {
        if (confirm("This feature is not fully implemented. Would you like to clear the UI view?")) {
            this.clearUI();
        }
    }
}

new NutritionLog();