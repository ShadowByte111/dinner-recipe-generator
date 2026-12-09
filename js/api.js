// Для виконання лабораторної роботи було обрано React 18,
// оскільки він дозволяє створювати інтерфейс за допомогою
// компонентів, керувати даними через стан (useState) та
// автоматично оновлювати сторінку після його зміни.
// Також React можна підключити через CDN без встановлення Node.js.

// const API_URL = 'https://www.themealdb.com/api/json/v1/1/random.php';
// const API_BASE = 'https://www.themealdb.com/api/json/v1/1/';
// const RANDOM_API = `${API_BASE}random.php`;

const API_BASE = '/api/recipes';

// Надсилає запит і перевіряє HTTP-статус відповіді.
async function fetchJson(url){
    const response = await fetch(url);

    if (!response.ok){
        throw new Error(`HTTP ${response.status}`);
    }

    return await response.json();
}


// Повертає один випадковий рецепт з нашого сервера.
// Фільтри передаються як query-параметри, а відбирає їх уже сервер.
async function getRecipe(selectedArea, isVegOnly){
    const params = new URLSearchParams();

    if (selectedArea){
        params.set('area', selectedArea);
    }

    if(isVegOnly){
        params.set('veg', '1');
    }

    try{
        return await fetchJson(`${API_BASE}/random?${params}`);
    } catch (error) {
        if (error.status === 404){
            throw new Error('NO_MATCHING_MEALS');
        }
        throw error;
    }
}


// Повертає один рецепт за id (для сторінки /recipe/:id).
async function getRecipeByID(id){
    return await fetchJson(`${API_BASE}/${encodeURIComponent(id)}`);
}


// Перетворює відповідь API на зручний для компонента об'єкт.
function prepareRecipe(meal){
    return{
        id: meal.idMeal,
        name: meal.strMeal,
        type: meal.strCategory || 'Категорія не вказана',
        timeMinutes: null,
        area: meal.strArea || '',
        image: meal.strMealThumb || '',
        instructions: meal.strInstructions || 'Інструкція для цієї страви відсутня',
        isVegetarian:
            meal.strCategory === 'Vegetarian' ||
            meal.strCategory === 'Vegan'
    };
}




// Вибирає випадковий елемент із масиву.
//const pickRandom = arr => arr[Math.floor(Math.random() * arr.length)];


// // Перевіряє, чи API справді повернув масив рецептів.
// function getMeals(data){
//     if (!data || !Array.isArray(data.meals) || data.meals.length === 0){
//         throw new Error('NO_MEALS');
//     }

//     return data.meals;
// }


// // Повертає повну інформацію про один випадково вибраний рецепт.
// async function getRecipe(selectedArea, isVegOnly){
    
//     // Без фільтрів використовуємо саме random.php
//     if (!selectedArea && !isVegOnly){
//         const data = await fetchJson(RANDOM_API);
//         return getMeals(data)[0];
//     }

//     let meals = [];

//     // Якщо вибрана тільки кухня світу.
//     if(selectedArea && !isVegOnly){
//         const data = await fetchJson(`${API_BASE}filter.php?a=${encodeURIComponent(selectedArea)}`);

//         meals = getMeals(data);
//     }
//     // Якщо вибрані тільки вегетаріанські страви.
//     else if (!selectedArea && isVegOnly){
//         const data = await fetchJson(`${API_BASE}filter.php?c=Vegetarian`);

//         meals = getMeals(data);
//     }
//     // Якщо вибрані і кухня, і вегетаріанські страви.
//     else{
//         const areaData = await fetchJson(`${API_BASE}filter.php?a=${encodeURIComponent(selectedArea)}`);
//         const vegetarianData = await fetchJson(`${API_BASE}filter.php?c=Vegetarian`);

//         const areaMeals = getMeals(areaData);
//         const vegetarianMeals = getMeals(vegetarianData);
//         const vegetarianIds = new Set(vegetarianMeals.map(meal => meal.idMeal));

//         // Залишаємо рецепти, які є в обох списках.
//         meals = areaMeals.filter(meal => vegetarianIds.has(meal.idMeal));

//         if(meals.length === 0){
//             throw new Error('NO_MATCHING_MEALS');
//         }
//     }


//     // filter.php повертає короткий список, тому отримуємо повний рецепт за ID.
//     const randomMeal = pickRandom(meals);
//     const detailsData = await fetchJson(`${API_BASE}lookup.php?i=${encodeURIComponent(randomMeal.idMeal)}`);

//     return getMeals(detailsData)[0];
// }
