// ОДНОРАЗОВИЙ СКРИПТ (запускати з папки server: node download-images.js)
// 1) Скачує картинку кожного рецепта з recipes.json у папку assets/img/recipes/
// 2) Називає файл img<id рецепта>.jpg, наприклад img52772.jpg
// 3) Замінює в recipes.json посилання на TheMealDB на локальний шлях до картинки

const fs = require('fs');
const path = require('path');

const jsonPath = path.join(__dirname, 'recipes.json');
const imgFolder = path.join(__dirname, 'images');

async function main() {
    const recipes = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

    // Створюємо папку, якщо її ще немає
    fs.mkdirSync(imgFolder, { recursive: true });

    for (const recipe of recipes) {
        // Якщо картинка вже локальна - пропускаємо
        if (!recipe.strMealThumb || !recipe.strMealThumb.startsWith('http')) {
            console.log(`Пропущено: ${recipe.strMeal}`);
            continue;
        }

        const fileName = `img${recipe.idMeal}.jpg`;
        const response = await fetch(recipe.strMealThumb);

        if (!response.ok) {
            console.log(`Не вдалося скачати: ${recipe.strMeal} (HTTP ${response.status})`);
            continue;
        }

        const buffer = Buffer.from(await response.arrayBuffer());
        fs.writeFileSync(path.join(imgFolder, fileName), buffer);

        // Шлях картинок
        recipe.strMealThumb = `/images/${fileName}`;
        console.log(`Скачано: ${fileName} - ${recipe.strMeal}`);
    }

    fs.writeFileSync(jsonPath, JSON.stringify(recipes, null, 2), 'utf8');
    console.log('Готово! recipes.json оновлено.');
}

main().catch(error => console.error('Помилка:', error));