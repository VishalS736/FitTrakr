from app import app, db, FoodItem

# Corrected and expanded food database
food_database = [
    # ===== FRUITS (All per 100g) =====
    { "name": "Apple (with skin)", "calories": 52, "protein": 0.3, "carbs": 14, "fat": 0.2, "fiber": 2.4 },
    { "name": "Banana (ripe)", "calories": 89, "protein": 1.1, "carbs": 23, "fat": 0.3, "fiber": 2.6 },
    { "name": "Mango (Alphonso)", "calories": 60, "protein": 0.8, "carbs": 15, "fat": 0.4, "fiber": 1.6 },
    { "name": "Papaya", "calories": 43, "protein": 0.5, "carbs": 11, "fat": 0.3, "fiber": 1.7 },
    { "name": "Guava", "calories": 68, "protein": 2.6, "carbs": 14, "fat": 1, "fiber": 5.4 },
    { "name": "Pomegranate", "calories": 83, "protein": 1.7, "carbs": 19, "fat": 1.2, "fiber": 4 },
    # ===== CHICKEN & EGGS =====
    { "name": "Chicken Breast (grilled)", "calories": 165, "protein": 31, "carbs": 0, "fat": 3.6, "fiber": 0 },
    { "name": "Chicken Thigh (roasted, with skin)", "calories": 209, "protein": 26, "carbs": 0, "fat": 11, "fiber": 0 },
    { "name": "Chicken Curry (homestyle)", "calories": 185, "protein": 22, "carbs": 5, "fat": 8, "fiber": 1 },
    { "name": "Egg (whole, boiled)", "calories": 155, "protein": 13, "carbs": 1.1, "fat": 11, "fiber": 0 },
    # ===== PANEER & DAIRY =====
    { "name": "Paneer", "calories": 296, "protein": 18, "carbs": 4, "fat": 22, "fiber": 0 },
    { "name": "Palak Paneer", "calories": 160, "protein": 10, "carbs": 8, "fat": 11, "fiber": 3 },
    { "name": "Curd (Dahi, full fat)", "calories": 98, "protein": 3.5, "carbs": 4.5, "fat": 5, "fiber": 0 },
    { "name": "Milk (Buffalo, full fat)", "calories": 97, "protein": 3.8, "carbs": 5.2, "fat": 6.9, "fiber": 0 },
    # ===== LEGUMES & PROTEIN SOURCES =====
    { "name": "Rajma (cooked)", "calories": 127, "protein": 8.7, "carbs": 22.8, "fat": 0.5, "fiber": 7.4 },
    { "name": "Peanut Butter", "calories": 588, "protein": 25, "carbs": 20, "fat": 50, "fiber": 6 },
    { "name": "Oats (rolled, dry)", "calories": 389, "protein": 16.9, "carbs": 66.3, "fat": 6.9, "fiber": 10.6 },
    { "name": "Whey Protein (1 scoop, ~30g serving)", "calories": 120, "protein": 24, "carbs": 3, "fat": 1, "fiber": 0 },
    { "name": "Soya Chunks (dry)", "calories": 345, "protein": 52, "carbs": 33, "fat": 0.5, "fiber": 13 },
    # ===== GRAINS & BREADS =====
    { "name": "White Rice (cooked)", "calories": 130, "protein": 2.7, "carbs": 28, "fat": 0.3, "fiber": 0.4 },
    { "name": "Roti (whole wheat, 1 medium)", "calories": 120, "protein": 4, "carbs": 25, "fat": 0.5, "fiber": 4 },
    { "name": "Bread (White, 1 slice)", "calories": 75, "protein": 2.5, "carbs": 14, "fat": 1, "fiber": 0.8 },
    { "name": "Bread (Brown, 1 slice)", "calories": 70, "protein": 3.0, "carbs": 12, "fat": 1.0, "fiber": 2.0 }
]

def seed_database():
    with app.app_context():
        # Clear existing data
        FoodItem.query.delete()
        
        # Add new data
        for item in food_database:
            food = FoodItem(**item)
            db.session.add(food)
            
        db.session.commit()
        print(f"Database seeded with {len(food_database)} food items.")

if __name__ == '__main__':
    seed_database()