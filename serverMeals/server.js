// Практикум 14. Найпростіший сервер на Express для «Генератора рецептів на вечерю».
// Сервер робить дві речі:
//   1) роздає файли сайту (HTML/CSS/JS/картинки) з кореня проєкту (папка на рівень вище за server);
//   2) віддає рецепти з локального файлу server/recipes.json замість TheMealDB.

const express = require('express');;
const path = require('path');
const recipes = require('./recipes.json');

const app = express();
const PORT = 3000;

// 1. Статичні файли сайту: http://localhost:3000 відкриває index.html
app.use(express.static(path.join(__dirname, '..')));

// Картинки рецептів (папка server/images) роздаються за адресою /images/...
app.use('/images', express.static(path.join(__dirname, 'images')));


// 2. Список усіх рецептів
app.get('/api/recipes', (req, res) => {
    res.json(recipes);
})

// 3. Випадковий рецепт (заміна random.php).
// Підтримує фільтри з форми: ?area=Italian і ?veg=1
// ВАЖЛИВО: цей маршрут стоїть ДО /:id, інакше слово "random" вважалося б id.
app.get('/api/recipes/random', (req, res) => {
    let list = recipes;

    if(req.query.area){
        list = list.filter(r => r.strArea === req.query.area);
    }

    if(req.query.veg === '1'){
        list = list.filter(r => r.strCategory === 'Vegetarian' || r.strCategory === 'Vegan');
    }

    if(list.length === 0){
        return res.status(404).json({ error: 'За цими фільтрами рецептів не знайдено' });
    }

    const randomRecipe = list[Math.floor(Math.random() * list.length)];
    res.json(randomRecipe);
});


// 4. Один рецепт за id (заміна lookup.php) або 404
app.get('/api/recipes/:id', (req, res) => {
    const recipe = recipes.find(r => r.idMeal === req.params.id);

    if (!recipe){
        return res.status(404).json({ error: 'Рецепт не знайдено' });
    }

    res.json(recipe);
});

// 5. Будь-який інший неіснуючий шлях /api/... теж повертає 404 у форматі JSON
app.use('/api', (req, res) => {
    res.status(404).json({ error: 'Не знайдено' });
});

app.listen(PORT, () => {
    console.log(`Сервер запущено на http://localhost:${PORT}`);
});