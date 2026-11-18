// БАТЬКІВСЬКИЙ КОМПОНЕНТ УСЬОГО ГЕНЕРАТОРА.
function App() {

    const [currentRoute, setCurrentRoute] = React.useState(() => matchRoute(window.location.hash));

    React.useEffect(() => {
        const handleHashChange = () => {
            setCurrentRoute(matchRoute(window.location.hash));
        };

        window.addEventListener('hashchange', handleHashChange);

        return () => window.removeEventListener('hashchange', handleHashChange);
    }, []);



    // Масив поточного рецепта зберігається в стані React.
    const [recipes, setRecipes] = React.useState([]);

    const [selectedArea, setSelectedArea] = React.useState('');
    const [isVegOnly, setIsVegOnly] = React.useState(false);

    const [isLoading, setIsLoading] = React.useState(false);
    const [status, setStatus] = React.useState('');
    const [statusClass, setStatusClass] = React.useState('');

    const [count, setCount] = React.useState(0);

    // НОВІ СТАНИ:
    const [favorites, setFavorites] = React.useState([]); // Масив улюблених страв

    const [historyList, setHistoryList] = React.useState(() => loadHistoryFromLocalStorage());

    const [activeTab, setActiveTab] = React.useState('history'); // Яку секцію показувати знизу: 'history' або 'favorites'

    // Одноразова міграція з localStorage в IndexedDB при старті
    React.useEffect(() => {
        async function initFavoritesDB() {
            try {
                let dbItems = await getAllFavoritesFromDB();
                const isMigrated = localStorage.getItem(MIGRATION_FLAG);

                // Якщо сховище порожнє і міграція ще не проводилась — переносимо з localStorage
                if (dbItems.length === 0 && !isMigrated) {
                    const localItems = loadFromLocalStorage();
                    for (const item of localItems) {
                        await saveFavoriteToDB({
                            id: item.id,
                            name: item.name,
                            image: item.image
                        });
                    }
                    localStorage.setItem(MIGRATION_FLAG, 'true');
                    dbItems = await getAllFavoritesFromDB();
                }

                setFavorites(dbItems);
            } catch (error) {
                console.error('Помилка роботи з IndexedDB:', error);
                setStatus('Локальна база даних IndexedDB недоступна. Використовується резервне сховище.');
                setStatusClass('status-error');
                setFavorites(loadFromLocalStorage());
            }
        }

        initFavoritesDB();
    }, []);

    // Функція для кліку по сердечку
    async function toggleFavorite(recipe) {
        const exists = favorites.some(fav => fav.id === recipe.id);

        try {
            if (exists) {
                await deleteFavoriteFromDB(recipe.id);
            } else {
                const newFavorite = {
                    id: recipe.id,
                    name: recipe.name,
                    image: recipe.image
                };
                await saveFavoriteToDB(newFavorite);
            }

            // Оновлюємо список напряму з IndexedDB
            const updatedFavorites = await getAllFavoritesFromDB();
            setFavorites(updatedFavorites);
            saveToLocalStorage(updatedFavorites); // синхронізуємо localStorage

        } catch (error) {
            console.error('Не вдалося оновити улюблені в IndexedDB:', error);
        }
    }

    // Лічильник у старому блоці історії розташований поза React.
    React.useEffect(() => {
        const historyCount = document.getElementById('history-count');

        if (historyCount) {
            historyCount.textContent = count;
        }
    }, [count]);


    // Завантажує рецепт і оновлює стан.
    async function regenerate(event) {

        if (event) {
            event.preventDefault();
        }

        setIsLoading(true);
        // setStatus('Завантажується рецепт...');
        // setStatusClass('status-loading');

        try {
            await new Promise(resolve => setTimeout(resolve, 1500));

            const meal = await getRecipe(selectedArea, isVegOnly);
            const prepared = prepareRecipe(meal);

            setRecipes([prepared]);

            setCount(previousCount => previousCount + 1);

            // setStatus('');
            // setStatusClass('');

            // Додаємо в історію (максимум 15 останніх страв, без дублікатів підряд)
            setHistoryList(prevHistory => {
                const filtered = prevHistory.filter(item => item.id !== prepared.id);
                const updatedHistory = [
                    { id: prepared.id, name: prepared.name, image: prepared.image },
                    ...filtered
                ].slice(0, 15);
                
                saveHistoryToLocalStorage(updatedHistory);
                return updatedHistory;
            });

        } catch (error) {
            console.error(error);

            if (error.message === 'NO_MATCHING_MEALS') {
                setStatus(
                    'За цими фільтрами рецептів не знайдено. ' +
                    'Зміни фільтри й спробуй ще раз.'
                );
            } else if (error.message === 'NO_MEALS') {
                setStatus(
                    'API не повернув рецепт. Спробуй ще раз.'
                );
            } else {
                setStatus(
                    'Не вдалося завантажити рецепт. ' +
                    'Перевір інтернет і спробуй ще раз.'
                );
            }

            setStatusClass('status-error');

        } finally {
            setIsLoading(false);
        }
    }


    return (
        <>
            {/* Навігація вгорі сторінки */}
            <div id="switch-fav-history-btns">
                <a 
                    href="#/" 
                    id="history-btn" 
                    className={currentRoute.view === 'home' ? 'active' : ''}
                    style={{ textDecoration: 'none', display: 'inline-block' }}
                >
                    🎲 Генератор та історія
                </a>
                <a 
                    href="#/favorites" 
                    id="favourite-btn" 
                    className={currentRoute.view === 'favorites' ? 'active' : ''}
                    style={{ textDecoration: 'none', display: 'inline-block' }}
                >
                    💕 Улюблені ({favorites.length})
                </a>
            </div>

            {/* Відображення активної сторінки */}
            {currentRoute.view === 'home' && (
                <HomePage
                    recipes={recipes}
                    regenerate={regenerate}
                    isLoading={isLoading}
                    favorites={favorites}
                    toggleFavorite={toggleFavorite}
                    selectedArea={selectedArea}
                    setSelectedArea={setSelectedArea}
                    isVegOnly={isVegOnly}
                    setIsVegOnly={setIsVegOnly}
                    count={count}
                    historyList={historyList}
                />
            )}
            
            {currentRoute.view == 'favorites' && (
                <FavouritesPage
                    favorites={favorites}
                    toggleFavorite={toggleFavorite}
                />
            )}

            {currentRoute.view === 'details' && (
                <RecipeDetailsPage
                    recipeId={currentRoute.params.id}
                    favorites={favorites}
                    toggleFavorite={toggleFavorite}
                />
            )}

            {currentRoute.view === '404' && (
                <NotFoundPage />
            )}
        </>
    )
    
}



ReactDOM.createRoot(
    document.getElementById('root')
).render(<App />);





// Підключаємо React до секції генератора в HTML.
// ReactDOM.createRoot(
//     document.getElementById('generate_recipe')
// ).render(<App />);





// function renderRecipe(meal){
//     
//     // Створюємо нові HTML-теги для картки
//     // const card = document.createElement('article');
//     // const img = document.createElement('img');
//     // const title = document.createElement('h3');
//     // const category = document.createElement('p');
//     // const instructionsTitle = document.createElement('h4');
//     // const instructions = document.createElement('p');

//     // // Наповнюємо теги даними з об'єкта
//     // img.src = meal.strMealThumb;
//     // img.alt = `${meal.strMealThumb} фото`;
//     // title.textContent = meal.strMeal;
//     // const details = [meal.strArea, meal.strCategory].filter(Boolean);
//     // category.className = 'meal-category';
//     // category.textContent = details.join(' · ');

//     // instructionsTitle.textContent = 'Як приготувати';
//     // instructions.className = 'meal-instructions';
//     // instructions.textContent = meal.strInstructions || 'Інструкція для цієї страви відсутня';

//     // if (meal.category === 'Vegetarian' || meal.strCategory === 'Vegan'){
//     //     card.classList.add('vegetarian');
//     // }

//     // // Збираємо картку докупи і вставляємо у контейнер
//     // card.append(img, title, category, instructionsTitle, instructions);
//     // resultContainer.replaceChildren(card);

// }


// function showLoading(isLoading){
//     generateButton.disabled = isLoading;

//     if(isLoading){
//         statusContainer.textContent = 'Завантажується рецепт...';
//         statusContainer.className = 'status-loading';
//     } else if (statusContainer.classList.contains('status-loading')){
//         clearStatus();
//     }
// }

// function showError(message){
//     statusContainer.textContent = message;
//     statusContainer.className = 'status-error';
// }

// function clearStatus() {
//     statusContainer.textContent = '';
//     statusContainer.className = '';
// }


// // Кожне натискання кнопки виконує новий запит до API.
// form.addEventListener('submit', async (e) => {
//     e.preventDefault();
//     showLoading(true);

//     try{
//         const meal = await getRecipe();
//         renderRecipe(meal);

//         count++;
//         historyCount.textContent = count;
//         clearStatus();
//     } catch(error){
//         console.error(error);

//         if (error.message === 'NO_MATCHING_MEALS') {
//             showError('За цими фільтрами рецептів не знайдено. Зміни фільтри й спробуй ще раз.');
//         } else if (error.message === 'NO_MEALS') {
//             showError('API не повернув рецепт. Спробуй натиснути кнопку ще раз.');
//         } else {
//             showError('Не вдалося завантажити рецепт. Перевір інтернет і спробуй ще раз.');
//         }
//     } finally {
//         showLoading(false);
//     }
// });

